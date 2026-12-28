import { BlogIndexTemplate } from "@/components/templates/blog-index-template/blog-index-template";
import { categories } from "@/data/demo-content";
import { demoTopicRepository } from "@/features/topics/demo-topic-repository";

export default async function DemoIndexPage() {
  const topics = await demoTopicRepository.list();
  return <BlogIndexTemplate categories={categories} demo topics={topics} />;
}
