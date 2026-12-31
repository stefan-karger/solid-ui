import { For, createMemo } from "solid-js"

import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
import {
  useDemoChat,
  type UIDataTypes,
  type UIMessage,
  createChat,
  getMessageText
} from "~/registry/lib/ai-demo-chat"
import { Bubble, BubbleContent } from "~/registry/ui/bubble"
import { Button } from "~/registry/ui/button"
import { CodeBlock, CodeBlockContent } from "~/registry/ui/code-block"
import { Message, MessageContent } from "~/registry/ui/message"
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle
} from "~/registry/ui/trace"

type SubagentMessage = UIMessage<
  unknown,
  UIDataTypes,
  {
    runCommand: {
      input: { command: string }
      output: { stdout: string }
    }
  }
>

type SubagentPart = SubagentMessage["parts"][number]

type ChatMessage = UIMessage<
  unknown,
  UIDataTypes,
  {
    researchAgent: {
      input: { task: string }
      output: SubagentMessage
    }
  }
>

type Part = ChatMessage["parts"][number]

const steps = [
  {
    command: "grep -rn cacheKey scripts",
    stdout:
      "scripts/optimize-images.ts:14:  const cacheKey = process.env.COMMIT_SHA"
  },
  {
    command: "sed -n 13,15p scripts/optimize-images.ts",
    stdout:
      'const cacheDir = ".next/cache/images"\nconst cacheKey = process.env.COMMIT_SHA\nconst cached = await restoreCache(cacheDir, cacheKey)'
  },
  {
    command: "ls public/images | wc -l",
    stdout: "1240"
  }
]

function getSubagentMessage(done: number, report?: string): SubagentMessage {
  const parts = steps.slice(0, done).map((step, index): SubagentPart => ({
    type: "tool-runCommand",
    toolCallId: `step-${index}`,
    state: "output-available",
    input: { command: step.command },
    output: { stdout: step.stdout }
  }))

  if (done < steps.length) {
    parts.push({
      type: "tool-runCommand",
      toolCallId: `step-${done}`,
      state: "input-available",
      input: { command: steps[done]!.command }
    })
  }

  if (report) {
    parts.push({ type: "text", text: report })
  }

  return { id: "research-agent", role: "assistant", parts }
}

const chat = createChat<ChatMessage>()
  .user("Why does image optimization rerun on every deploy?")
  .assistant(({ writer }) => {
    const subagent = writer
      .tool("researchAgent", {
        input: {
          task: "Find out why image optimization reruns on every deploy."
        }
      })
      .sleep(600)
    steps.forEach((_, index) => {
      subagent
        .output(getSubagentMessage(index), { preliminary: true })
        .sleep(1000)
    })
    subagent
      .output(
        getSubagentMessage(
          steps.length,
          "The cache is keyed on the commit SHA, so every deploy misses it and optimizes all 1,240 images again."
        )
      )
      .sleep(400)
    writer.text(
      "Image optimization reruns because its cache is keyed on the commit SHA, which changes on every deploy. Key the cache on a hash of public/images instead, and unchanged images will be skipped."
    )
  })

const transcript = chat.get()
const [question] = chat.get(1)
const transport = chat.transport({ delayMs: 20 })

function StepRow(componentProps: {
  part: Extract<SubagentPart, { type: "tool-runCommand" }>
  running: boolean
}) {
  const content = createMemo(() => {
    const { part, running } = componentProps
    const command = part.input?.command
    if (part.state === "output-available") {
      return (
        <TraceCollapsible>
          <TraceCollapsibleTrigger>
            <TraceLine>
              <TraceIcon>
                <IconPlaceholder
                  lucide="CircleCheckIcon"
                  solar="CheckCircleIcon"
                />
              </TraceIcon>
              <TraceTitle>Ran {command}</TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            <CodeBlock size="sm">
              <CodeBlockContent wrap class="max-h-64">
                {part.output.stdout}
              </CodeBlockContent>
            </CodeBlock>
          </TraceCollapsibleContent>
        </TraceCollapsible>
      )
    }
    return (
      <TraceLine status={running ? "running" : "error"}>
        <TraceIcon>
          {running ? (
            <IconPlaceholder
              lucide="LoaderCircleIcon"
              solar="LoaderIcon"
              class="animate-spin"
            />
          ) : (
            <IconPlaceholder
              lucide="CircleExclamationPointIcon"
              solar="DangerCircleIcon"
            />
          )}
        </TraceIcon>
        <TraceTitle>
          {running ? "Running" : "Failed to run"} {command}
        </TraceTitle>
      </TraceLine>
    )
  })
  return <>{content()}</>
}

function SubagentRow(componentProps: {
  part: Extract<Part, { type: "tool-researchAgent" }>
  streaming: boolean
}) {
  const content = createMemo(() => {
    const { part, streaming } = componentProps
    const done = part.state === "output-available" && !part.preliminary
    const running = !done && part.state !== "output-error" && streaming
    const parts = part.state === "output-available" ? part.output.parts : []
    const report = parts
      .map((agentPart) => (agentPart.type === "text" ? agentPart.text : ""))
      .join("")
    const line = (
      <TraceLine status={done ? undefined : running ? "running" : "error"}>
        <TraceIcon>
          {done ? (
            <IconPlaceholder lucide="CircleCheckIcon" solar="CheckCircleIcon" />
          ) : running ? (
            <IconPlaceholder
              lucide="LoaderCircleIcon"
              solar="LoaderIcon"
              class="animate-spin"
            />
          ) : (
            <IconPlaceholder
              lucide="CircleExclamationPointIcon"
              solar="DangerCircleIcon"
            />
          )}
        </TraceIcon>
        <TraceTitle>
          {done ? "Ran" : running ? "Running" : "Failed to run"} the research
          subagent
        </TraceTitle>
      </TraceLine>
    )
    if (parts.length === 0) {
      return line
    }
    return (
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
        <TraceCollapsibleContent class="flex flex-col gap-3">
          <Trace>
            {
              <For each={parts}>
                {(agentPart) =>
                  agentPart.type === "tool-runCommand" ? (
                    <StepRow part={agentPart} running={running} />
                  ) : null
                }
              </For>
            }
          </Trace>
          {report && <p>{report}</p>}
        </TraceCollapsibleContent>
      </TraceCollapsible>
    )
  })
  return <>{content()}</>
}

export default function SubagentDemo() {
  const { messages, sendMessage, setMessages, status } = useDemoChat({
    messages: transcript,
    transport
  })
  const busy = () => status() === "submitted" || status() === "streaming"

  return (
    <div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
      {
        <For each={messages()}>
          {(message) => {
            const content = createMemo(() => {
              if (message.role === "user") {
                return (
                  <Message align="end">
                    <MessageContent>
                      <Bubble align="end" variant="muted">
                        <BubbleContent>{getMessageText(message)}</BubbleContent>
                      </Bubble>
                    </MessageContent>
                  </Message>
                )
              }

              const streaming = busy() && message === messages().at(-1)
              const agents = message.parts.filter(
                (part) => part.type === "tool-researchAgent"
              )
              const text = getMessageText(message)

              return (
                <Message>
                  <MessageContent class="gap-4">
                    {agents.length > 0 && (
                      <Trace>
                        {
                          <For each={agents}>
                            {(part) => (
                              <SubagentRow part={part} streaming={streaming} />
                            )}
                          </For>
                        }
                      </Trace>
                    )}
                    {text && <p>{text}</p>}
                  </MessageContent>
                </Message>
              )
            })
            return <>{content()}</>
          }}
        </For>
      }
      {!busy() && (
        <Button
          variant="outline"
          size="sm"
          class="mt-auto self-start"
          onClick={() => {
            setMessages([])
            sendMessage(question)
          }}
        >
          Replay
        </Button>
      )}
    </div>
  )
}
