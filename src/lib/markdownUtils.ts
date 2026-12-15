// Markdown 處理工具
// 用於將 markdown 文字轉換為可在 PDF 中渲染的結構化資料

export interface MarkdownElement {
  type:
    | "heading"
    | "paragraph"
    | "list"
    | "listItem"
    | "strong"
    | "em"
    | "link"
    | "text"
    | "hr";
  level?: number; // 用於標題層級 (1-6)
  content?: string;
  href?: string; // 用於連結
  ordered?: boolean; // 用於列表類型
  children?: MarkdownElement[];
}

// 基本的 markdown 解析器（用於 PDF）
export function parseMarkdownForPDF(markdown: string): MarkdownElement[] {
  const lines = markdown.split("\n");
  const elements: MarkdownElement[] = [];
  let currentList: MarkdownElement | null = null;
  let inList = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // 空行處理
    if (!line) {
      if (inList) {
        inList = false;
        currentList = null;
      }
      continue;
    }

    // 標題處理 (# ## ###)
    const headingMatch = line.match(/^(#{1,6})\s+(.+)/);
    if (headingMatch) {
      if (inList) {
        inList = false;
        currentList = null;
      }
      elements.push({
        type: "heading",
        level: headingMatch[1].length,
        content: headingMatch[2],
      });
      continue;
    }

    // 水平線處理 (---)
    if (line.match(/^-{3,}$/)) {
      if (inList) {
        inList = false;
        currentList = null;
      }
      elements.push({
        type: "hr",
      });
      continue;
    }

    // 無序列表處理 (- * +)
    const unorderedListMatch = line.match(/^[-*+]\s+(.+)/);
    if (unorderedListMatch) {
      if (!inList || currentList?.ordered) {
        // 開始新的無序列表
        currentList = {
          type: "list",
          ordered: false,
          children: [],
        };
        elements.push(currentList);
        inList = true;
      }

      if (currentList && currentList.children) {
        currentList.children.push({
          type: "listItem",
          children: parseInlineMarkdown(unorderedListMatch[1]),
        });
      }
      continue;
    }

    // 有序列表處理 (1. 2. 3.)
    const orderedListMatch = line.match(/^\d+\.\s+(.+)/);
    if (orderedListMatch) {
      if (!inList || !currentList?.ordered) {
        // 開始新的有序列表
        currentList = {
          type: "list",
          ordered: true,
          children: [],
        };
        elements.push(currentList);
        inList = true;
      }

      if (currentList && currentList.children) {
        currentList.children.push({
          type: "listItem",
          children: parseInlineMarkdown(orderedListMatch[1]),
        });
      }
      continue;
    }

    // 一般段落處理
    if (inList) {
      inList = false;
      currentList = null;
    }

    elements.push({
      type: "paragraph",
      children: parseInlineMarkdown(line),
    });
  }

  return elements;
}

// 解析行內 markdown 元素 (粗體、斜體、連結等)
function parseInlineMarkdown(text: string): MarkdownElement[] {
  const elements: MarkdownElement[] = [];
  let currentIndex = 0;

  // 處理行內格式的正則表達式
  const inlineRegex =
    /(\*\*([^*]+)\*\*)|(\*([^*]+)\*)|(\[([^\]]+)\]\(([^)]+)\))/g;
  let match;

  while ((match = inlineRegex.exec(text)) !== null) {
    // 添加前面的純文字
    if (match.index > currentIndex) {
      const plainText = text.slice(currentIndex, match.index);
      if (plainText) {
        elements.push({
          type: "text",
          content: plainText,
        });
      }
    }

    // 處理匹配的格式
    if (match[1]) {
      // 粗體 **text**
      elements.push({
        type: "strong",
        content: match[2],
      });
    } else if (match[3]) {
      // 斜體 *text*
      elements.push({
        type: "em",
        content: match[4],
      });
    } else if (match[5]) {
      // 連結 [text](url)
      elements.push({
        type: "link",
        content: match[6],
        href: match[7],
      });
    }

    currentIndex = match.index + match[0].length;
  }

  // 添加剩餘的純文字
  if (currentIndex < text.length) {
    const remainingText = text.slice(currentIndex);
    if (remainingText) {
      elements.push({
        type: "text",
        content: remainingText,
      });
    }
  }

  return elements;
}

// 將解析後的 markdown 轉換為純文字（用於簡單顯示）
export function markdownToPlainText(markdown: string): string {
  return markdown
    .replace(/#{1,6}\s+/g, "") // 移除標題符號
    .replace(/\*\*([^*]+)\*\*/g, "$1") // 移除粗體格式
    .replace(/\*([^*]+)\*/g, "$1") // 移除斜體格式
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") // 只保留連結文字
    .replace(/^[-*+]\s+/gm, "• ") // 轉換無序列表
    .replace(/^\d+\.\s+/gm, "") // 移除有序列表編號
    .replace(/^-{3,}$/gm, "────────"); // 轉換水平線
}

// 檢查文字是否包含 markdown 格式
export function hasMarkdownFormatting(text: string): boolean {
  const markdownPatterns = [
    /#{1,6}\s+/, // 標題
    /\*\*[^*]+\*\*/, // 粗體
    /\*[^*]+\*/, // 斜體
    /\[[^\]]+\]\([^)]+\)/, // 連結
    /^[-*+]\s+/m, // 無序列表
    /^\d+\.\s+/m, // 有序列表
    /^-{3,}$/m, // 水平線
  ];

  return markdownPatterns.some((pattern) => pattern.test(text));
}
