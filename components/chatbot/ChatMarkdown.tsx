
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

const components: Components = {
    h1: ({ children }) => (
        <h1 className="text-lg font-bold text-[#292524]">
            {children}
        </h1>
    ),
    h2: ({ children }) => (
        <h2 className="text-base font-bold text-[#292524]">
            {children}
        </h2>
    ),
    h3: ({ children }) => (
        <h3 className="text-sm font-bold text-[#292524]">
            {children}
        </h3>
    ),
    ul: ({ children }) => (
        <ul className="list-disc space-y-1 pl-5">{children}</ul>
    ),
    ol: ({ children }) => (
        <ol className="list-decimal space-y-1 pl-5">{children}</ol>
    ),
    blockquote: ({ children }) => (
        <blockquote className="border-l-2 border-[#F4C6CB] pl-3 text-[#5B6470]">
            {children}
        </blockquote>
    ),
    a: ({ children, href }) => (
        <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="text-[#B42332] underline underline-offset-2"
        >
            {children}
        </a>
    ),
    hr: () => <hr className="border-[#E7E3DC]" />,
};

export default function ChatMarkdown({
    content,
}: {
    content: string;
}) {
    return (
        <div className="space-y-2 text-sm leading-6 [&_li>p]:m-0 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-[#292524] [&_pre]:p-3 [&_pre]:text-white [&_code]:rounded [&_code]:bg-[#F1EFEA] [&_code]:px-1">
            <Markdown
                remarkPlugins={[remarkGfm]}
                components={components}
            >
                {content}
            </Markdown>
        </div>
    );
}
