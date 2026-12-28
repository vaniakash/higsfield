import { Suspense } from "react";
import { McpNavbar } from "@/components/mcp/McpNavbar";
import ImageCreator from "./ImageCreator";
import styles from "./image.module.css";

export const metadata = {
  title: "Create AI Images | Higsfield",
  description: "Generate images from a prompt or a reference photo using Nano Banana 3 and FLUX 3.1.",
  alternates: { canonical: "https://higsfield.in/ai/image" },
};

export default function ImagePage() {
  return <div className={styles.page}>
    <McpNavbar />
    <Suspense><ImageCreator /></Suspense>
  </div>;
}
