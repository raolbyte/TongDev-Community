"use client"

import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import rehypeHighlight from "rehype-highlight"
import "highlight.js/styles/atom-one-dark.css"

interface MarkdownRendererProps {
  content: string
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <div className="markdown-content prose prose-lg max-w-none dark:prose-invert">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          // Custom heading rendering
          h1: ({ node, ...props }) => (
            <h1 className="text-4xl font-bold mb-4 mt-8 text-foreground" {...props} />
          ),
          h2: ({ node, ...props }) => (
            <h2 className="text-3xl font-bold mb-3 mt-6 text-foreground" {...props} />
          ),
          h3: ({ node, ...props }) => (
            <h3 className="text-2xl font-bold mb-2 mt-4 text-foreground" {...props} />
          ),
          // Custom paragraph
          p: ({ node, ...props }) => (
            <p className="mb-4 leading-relaxed text-foreground" {...props} />
          ),
          // Custom link
          a: ({ node, ...props }) => (
            <a
              className="text-secondary hover:underline font-bold"
              target="_blank"
              rel="noopener noreferrer"
              {...props}
            />
          ),
          // Custom code block
          code: ({ node, className, children, ...props }) => {
            const match = /language-(\w+)/.exec(className || "");
            const isInline = !match;

            if (isInline) {
              return (
                <code
                  className="bg-muted px-1.5 py-0.5 border border-border text-sm font-code text-foreground"
                  {...props}
                >
                  {children}
                </code>
              );
            }

            return (
              <div className="relative group my-6">
                <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(String(children).trim());
                    }}
                    className="px-2 py-1 text-xs bg-background border border-border hover:bg-muted transition-colors"
                  >
                    Copy
                  </button>
                </div>
                <pre className="!bg-[#282c34] border-2 border-border p-4 overflow-x-auto">
                  <code className={className} {...props}>
                    {children}
                  </code>
                </pre>
              </div>
            );
          },
          // Custom blockquote
          blockquote: ({ node, ...props }) => (
            <blockquote
              className="border-l-4 border-secondary pl-4 italic my-4 text-muted-foreground"
              {...props}
            />
          ),
          // Custom list
          ul: ({ node, ...props }) => (
            <ul className="list-disc list-inside mb-4 space-y-2" {...props} />
          ),
          ol: ({ node, ...props }) => (
            <ol className="list-decimal list-inside mb-4 space-y-2" {...props} />
          ),
          // Custom table
          table: ({ node, ...props }) => (
            <div className="overflow-x-auto my-6">
              <table className="w-full border-2 border-border" {...props} />
            </div>
          ),
          th: ({ node, ...props }) => (
            <th className="border-2 border-border px-4 py-2 bg-muted font-bold text-left" {...props} />
          ),
          td: ({ node, ...props }) => (
            <td className="border-2 border-border px-4 py-2" {...props} />
          ),
          // Custom hr
          hr: ({ node, ...props }) => (
            <hr className="my-8 border-t-2 border-border" {...props} />
          ),
          // Custom image
          img: ({ node, ...props }) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className="max-w-full h-auto my-6 border-2 border-border"
              {...props}
              alt={props.alt || "Image"}
            />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
