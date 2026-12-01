import { useState, type ComponentType, type SVGProps } from "react"

import { ChevronRight, CircleCheck, Phone, TriangleAlert } from "lucide-react"
import { useTranslation } from "react-i18next"

import { OPERATIONS_CENTER_PHONE } from "~/config/app"
import { Button, Dialog } from "~/core"
import { cn } from "~/utils/cn"

/** A line icon for what holds the robot; the band adds the red "!". */
export type NoticeBandIcon = ComponentType<SVGProps<SVGSVGElement>>

/** One thing the band can say. The caller lists them most urgent first. */
export type NoticeIssue = {
  key: string
  /** attention: staff must act. call: only the call center can fix it. */
  kind: "attention" | "call"
  title: string
  /** attention: the line under the title. */
  detail?: string
  /** attention: what holds the robot, drawn as on the attention panel. */
  icon?: NoticeBandIcon
  /** attention: opens the attention panel. */
  onRespond?: () => void
  /** call: the support code read to the operator. */
  code?: string
  /** call with no code: what to tell the call center, in its place. */
  tell?: string
}

/**
 * The band above Home's task cards (Yotaro 2026-12-01). Always there and
 * always 72px, so the cards never move: "No issues" when the list is empty,
 * else the first issue, with "N more" pinned to the right edge opening the
 * whole list. A call puts the number and the code side by side, the same
 * size, because the operator asks for the code on that call.
 */
export function NoticeBand({ issues }: { issues: NoticeIssue[] }) {
  const { t } = useTranslation(["app", "common"])
  const [listOpen, setListOpen] = useState(false)
  const top = issues[0] ?? null
  const more = issues.length - 1

  return (
    <>
      <div
        className={cn(
          "flex h-18 shrink-0 items-center gap-3 rounded-lg border-2 px-5",
          top
            ? "border-error bg-error-subtle text-error"
            : "border-transparent bg-subtle text-primary"
        )}
      >
        {top ? (
          <IssueRow issue={top} />
        ) : (
          <>
            <CircleCheck
              aria-hidden="true"
              className="size-7 shrink-0 text-secondary"
            />
            <p className="min-w-0 flex-1 truncate text-lg font-bold">
              {t("workflow.home.notice.ok")}
            </p>
          </>
        )}
        {more > 0 && (
          <Button
            variant="unstyled"
            size="unstyled"
            type="button"
            onClick={() => setListOpen(true)}
            className="flex min-h-11 shrink-0 items-center gap-1 rounded-full bg-black/8 px-4 text-base font-bold"
          >
            {t("workflow.home.notice.more", { count: more })}
            <ChevronRight aria-hidden="true" className="size-5" />
          </Button>
        )}
      </div>
      <Dialog.Popup
        open={listOpen}
        onClose={() => setListOpen(false)}
        closeLabel={t("common:actions.close")}
        title={t("workflow.home.notice.count", { count: issues.length })}
        size="wide"
      >
        <ul className="grid gap-3">
          {issues.map((issue) => (
            <li
              key={issue.key}
              className="flex h-18 items-center gap-3 rounded-lg border-2 border-error bg-error-subtle px-5 text-error"
            >
              <IssueRow
                issue={issue}
                onRespond={
                  issue.onRespond &&
                  (() => {
                    setListOpen(false)
                    issue.onRespond?.()
                  })
                }
              />
            </li>
          ))}
        </ul>
      </Dialog.Popup>
    </>
  )
}

/** The icon, the two lines, and what sits on the right for one issue. */
function IssueRow({
  issue,
  onRespond = issue.onRespond,
}: {
  issue: NoticeIssue
  onRespond?: () => void
}) {
  const { t } = useTranslation("app")
  return (
    <>
      <IssueIcon icon={issue.icon} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-lg font-bold">{issue.title}</p>
        <p className="truncate text-base text-primary">
          {issue.kind === "call"
            ? (issue.tell ?? t("workflow.home.notice.callPrompt"))
            : issue.detail}
        </p>
      </div>
      {issue.kind === "call" ? (
        <p className="flex shrink-0 items-center gap-2 text-primary">
          <Phone aria-hidden="true" className="size-6" />
          <span className="text-2xl font-bold">{OPERATIONS_CENTER_PHONE}</span>
          {issue.code && (
            <>
              <span className="ml-4 text-base">
                {`${String(t("workflow.home.notice.codeLabel"))}:`}
              </span>
              <span className="text-2xl font-bold">{issue.code}</span>
            </>
          )}
        </p>
      ) : (
        onRespond && (
          <Button
            type="button"
            variant="secondary"
            onClick={onRespond}
            className="shrink-0"
          >
            {t("workflow.home.notice.respond")}
          </Button>
        )
      )}
    </>
  )
}

/** The cause's line icon with a red "!", or the warning triangle. */
function IssueIcon({ icon: Icon }: { icon?: NoticeBandIcon }) {
  if (!Icon) {
    return <TriangleAlert aria-hidden="true" className="size-7 shrink-0" />
  }
  return (
    <span className="relative me-1 shrink-0">
      <Icon aria-hidden="true" className="size-8 text-error" />
      {/* The "!" drawn, not typed, so it is a mark and not small text. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="absolute -inset-e-1.5 -bottom-1 size-4.5 rounded-full bg-error text-inverse"
      >
        <path
          d="M8 4v5"
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
        />
        <circle cx="8" cy="12" r="1.2" fill="currentColor" />
      </svg>
    </span>
  )
}
