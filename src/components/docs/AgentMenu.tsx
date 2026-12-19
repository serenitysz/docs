import * as Menu from "@radix-ui/react-dropdown-menu";
import { ArrowUpRight, Bot, ChevronDown, ClipboardCopy, FileText, MessageSquare, ScrollText } from "lucide-react";
import { copyText } from "./CodeBlock";
import { markdown, markdownPath } from "@/pages/docs/markdown";
import { askPrompt } from "@/pages/docs/prompts";
import type { Page } from "@/pages/docs/content";

const chats = [
  { name: "Claude", url: "https://claude.ai/new?q=" },
  { name: "ChatGPT", url: "https://chatgpt.com/?q=" },
];

function Item({ icon: Icon, title, detail, external = false }: {
  icon: typeof Bot; title: string; detail: string; external?: boolean;
}) {
  return (
    <>
      <Icon aria-hidden />
      <span><b>{title}</b><small>{detail}</small></span>
      {external && <ArrowUpRight className="doc-menu-out" aria-hidden />}
    </>
  );
}

export default function AgentMenu({ page, prompt }: { page: Page; prompt: string }) {
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger className="doc-agent">
        <Bot aria-hidden />Use with agent<ChevronDown aria-hidden />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content className="doc-ui doc-menu" align="end" sideOffset={8} collisionPadding={16}>
          <Menu.Item onSelect={() => copyText(prompt, "Prompt copied")}>
            <Item icon={ClipboardCopy} title="Copy prompt" detail="A scoped task for your coding agent" />
          </Menu.Item>
          <Menu.Item onSelect={() => copyText(markdown(page), "Page copied as Markdown")}>
            <Item icon={FileText} title="Copy as Markdown" detail="This page, ready to paste as context" />
          </Menu.Item>
          <Menu.Separator />
          {chats.map(chat => (
            <Menu.Item key={chat.name} asChild>
              <a href={chat.url + encodeURIComponent(askPrompt(page))} target="_blank" rel="noreferrer">
                <Item icon={MessageSquare} title={"Open in " + chat.name} detail="Ask about this page" external />
              </a>
            </Menu.Item>
          ))}
          <Menu.Separator />
          <Menu.Item asChild>
            <a href={markdownPath(page)}><Item icon={ScrollText} title="View Markdown" detail={markdownPath(page)} /></a>
          </Menu.Item>
          <Menu.Item asChild>
            <a href="/llms.txt"><Item icon={ScrollText} title="llms.txt" detail="Index of every page for agents" /></a>
          </Menu.Item>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
