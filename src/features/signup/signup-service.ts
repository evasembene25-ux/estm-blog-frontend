export type SignupAction =
  | { step: "request"; email: string }
  | {
      step: "confirm";
      email: string;
      code: string;
      display_name: string;
      password: string;
    };

export type SignupServiceResult = {
  status: number;
  message: string;
  uncertain?: boolean;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function boundedText(value: unknown, maximum: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= maximum;
}

// Consigne du projet : 12 caractères minimum, différent du nom et de l’adresse.
function validPassword(value: unknown, forbidden: string[]): value is string {
  if (typeof value !== "string" || value.length < 12 || value.length > 1024) return false;
  const normalized = value.trim().toLowerCase();
  return forbidden.every((item) => item.trim().toLowerCase() !== normalized);
}

export function parseSignupAction(value: unknown): SignupAction | undefined {
  if (!isRecord(value) || !boundedText(value.email, 320) || !emailPattern.test(value.email.trim())) {
    return undefined;
  }

  const email = value.email.trim();
  if (value.step === "request") return { step: "request", email };

  if (
    value.step !== "confirm"
    || !boundedText(value.code, 128)
    || !boundedText(value.display_name, 120)
    || !validPassword(value.password, [value.display_name, email])
  ) {
    return undefined;
  }

  return {
    step: "confirm",
    email,
    code: value.code.trim(),
    display_name: value.display_name.trim(),
    password: value.password,
  };
}

function messageForStatus(status: number, step: SignupAction["step"]): string {
  if (status === 400 && step === "confirm") {
    return "Le code de confirmation est invalide ou expiré. Vérifiez-le puis réessayez.";
  }
  if (status === 409) {
    return "Cette demande est en conflit avec l’état actuel de l’inscription. Vérifiez les informations avant de réessayer.";
  }
  if (status === 422) {
    return "Certaines informations ne sont pas valides. Vérifiez les champs puis réessayez.";
  }
  if (status === 429) {
    return "Trop de demandes ont été effectuées. Attendez avant de réessayer.";
  }
  if (status >= 500) {
    return "Le service d’inscription est temporairement indisponible. Aucune création n’est confirmée.";
  }
  return "Le service n’a pas accepté cette demande. Vérifiez les informations puis réessayez.";
}

export async function forwardSignupAction(
  action: SignupAction,
  apiBaseUrl: string | undefined,
  fetcher: typeof fetch = fetch,
): Promise<SignupServiceResult> {
  if (!apiBaseUrl) {
    return {
      status: 503,
      message: "Le service d’inscription est temporairement indisponible. Aucune création n’est confirmée.",
    };
  }

  let baseUrl: URL;
  try {
    baseUrl = new URL(apiBaseUrl);
  } catch {
    return {
      status: 503,
      message: "Le service d’inscription est temporairement indisponible. Aucune création n’est confirmée.",
    };
  }

  if (
    !["https:", "http:"].includes(baseUrl.protocol)
    || baseUrl.username
    || baseUrl.password
    || baseUrl.search
    || baseUrl.hash
  ) {
    return {
      status: 503,
      message: "Le service d’inscription est temporairement indisponible. Aucune création n’est confirmée.",
    };
  }

  const endpoint = action.step === "request"
    ? "/api/v1/auth/signup"
    : "/api/v1/auth/signup/confirm";
  const payload = action.step === "request"
    ? { email: action.email }
    : {
        email: action.email,
        code: action.code,
        display_name: action.display_name,
        password: action.password,
      };

  try {
    const response = await fetcher(new URL(endpoint, baseUrl), {
      method: "POST",
      headers: { accept: "application/json", "content-type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    if (action.step === "request" && response.status === 202) {
      return {
        status: 202,
        message: "La demande a été acceptée. Cette réponse ne confirme pas l’envoi d’un courriel ni la création d’un compte.",
      };
    }

    if (action.step === "confirm" && response.status === 201) {
      return { status: 201, message: "Votre compte a été créé." };
    }

    const status = [400, 409, 422, 429].includes(response.status)
      ? response.status
      : response.status >= 500
        ? response.status
        : 502;
    return { status, message: messageForStatus(status, action.step) };
  } catch {
    return {
      status: 503,
      message: "La réponse du service n’a pas pu être reçue. Le résultat de cette demande est incertain ; aucune création n’est confirmée.",
      uncertain: true,
    };
  }
}
