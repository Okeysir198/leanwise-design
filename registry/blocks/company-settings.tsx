"use client"

import * as React from "react"
import { SaveIcon, Trash2Icon } from "lucide-react"

import { useAnswer, type Answer } from "./use-answer"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

const TEXT = {
  title: "Company",
  name: "Name",
  taxCode: "Tax code (optional)",
  taxCodeFixed: "Tax code",
  customerNo: "LeanWise customer number",
  save: "Save",
  saved: "Saved",
  missing: "Please fill this in.",
  failed: "That did not work. Please try again.",
}

const Fact = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <dl className="flex items-baseline justify-between gap-4 text-sm not-first:border-t not-first:pt-5"><dt className="shrink-0 font-medium">{label}</dt><dd className="min-w-0 text-right tabular-nums wrap-anywhere">{children}</dd></dl>
)

/* What the company is called: its name, its tax code and, once LeanWise has set it, the customer number, which
   nobody can change here. `onSave` does the request; an answer in words is a no, shown above the button. */
type CompanySettingsProps = Omit<React.ComponentProps<typeof Card>, "children"> & {
  company: { name: string; taxCode?: string; customerNo?: string }
  /** The form starts as changed: `company` is the app's proposal, such as the last bill's, and one press saves it. */
  unsaved?: boolean
  /** A line of the app above the button. */
  hint?: React.ReactNode
  texts?: Partial<typeof TEXT>
} & ({
  /** Gets both values, a read-only one as it was given. */
  onSave: (values: { name: string; taxCode: string }) => Answer | Promise<Answer>
  /** What can't be changed here: it stands as text, and an empty one is left out. */
  readOnly?: ("name" | "taxCode")[] | false
} | {
  /** Nothing can be changed here: no form and no "Save". */
  readOnly: true
  onSave?: undefined
})

function CompanySettings({ company, onSave, readOnly = false, unsaved = false, hint, texts, className, ...props }: CompanySettingsProps) {
  const t = { ...TEXT, ...texts }
  const fixed = (key: "name" | "taxCode") => readOnly && (readOnly === true || readOnly.includes(key))
  const id = React.useId()
  const form = React.useRef<HTMLFormElement>(null)
  /* `saved` stays until the next letter: typed on while the request ran, the form is unsaved again. */
  const [state, setState] = React.useState<"same" | "changed" | "saved">(unsaved ? "changed" : "same")
  const edits = React.useRef(0)
  const { busy, refused, setRefused, ask } = useAnswer(t.failed)
  const [empty, setEmpty] = React.useState(false)
  const send = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (state !== "changed" || busy) return
    const data = new FormData(e.currentTarget)
    const [name, taxCode] = (["name", "taxCode"] as const).map((k) => (fixed(k) ? (company[k] ?? "") : String(data.get(k) ?? "").trim()))
    const missing = !name && !fixed("name")
    setEmpty(missing)
    if (missing) return form.current?.querySelector("input")?.focus()
    const sent = edits.current
    void ask(() => onSave?.({ name, taxCode }), () => { if (edits.current === sent) setState("saved") })
  }
  const off = state !== "changed" || busy
  const fact = (key: "name" | "taxCode") => (company[key] ? <Fact label={key === "name" ? t.name : t.taxCodeFixed}>{company[key]}</Fact> : null)
  const nameField = fixed("name") ? fact("name") : (
    <Field data-invalid={empty || undefined}>
      <FieldLabel htmlFor={`${id}-name`}>{t.name}</FieldLabel>
      <Input id={`${id}-name`} name="name" autoComplete="organization" className="h-11 md:h-10" defaultValue={company.name} aria-invalid={empty || undefined} aria-describedby={empty ? `${id}-error` : undefined} />
      {empty ? <FieldError id={`${id}-error`}>{t.missing}</FieldError> : null}
    </Field>
  )
  const taxField = fixed("taxCode") ? fact("taxCode") : (
    <Field>
      <FieldLabel htmlFor={`${id}-tax`}>{t.taxCode}</FieldLabel>
      <Input id={`${id}-tax`} name="taxCode" autoComplete="off" className="h-11 md:h-10" defaultValue={company.taxCode} />
    </Field>
  )
  const body = (
    <>
      {nameField}
      {taxField}
      {company.customerNo ? <Fact label={t.customerNo}>{company.customerNo}</Fact> : null}
      {hint != null ? <div className="text-muted-foreground text-sm">{hint}</div> : null}
    </>
  )
  return (
    <Card className={cn("max-w-2xl", className)} {...props}>
      <CardHeader><CardTitle>{t.title}</CardTitle></CardHeader>
      <CardContent>
        {fixed("name") && fixed("taxCode") ? <FieldGroup className="gap-5">{body}</FieldGroup> : (
          <form ref={form} method="post" noValidate onSubmit={send} onInput={() => { edits.current++; setState("changed"); setEmpty(false); setRefused(null) }}>
            <FieldGroup className="gap-5">
              {body}
              {refused ? <p role="alert" className="text-destructive text-sm">{refused.text}</p> : null}
              <div className="flex items-center justify-end gap-3">
                <span role="status" className="text-success-soft-foreground text-sm font-medium">{state === "saved" ? t.saved : null}</span>
                <Button type="submit" aria-disabled={off || undefined} className="h-10 px-4 aria-disabled:opacity-50">
                  {busy ? <Spinner data-icon="inline-start" aria-hidden="true" /> : <SaveIcon data-icon="inline-start" aria-hidden="true" />}{t.save}
                </Button>
              </div>
            </FieldGroup>
          </form>
        )}
      </CardContent>
    </Card>
  )
}

const CLOSE_TEXT = {
  title: "Close the account",
  description: "Deletes all its data, for everyone in it.",
  close: "Close account",
  question: (name: string) => `Close the account of ${name}?`,
  warning: "Deletes all data, for everyone in the company. This can't be undone.",
  keep: "Keep it",
  failed: TEXT.failed,
}

/* The end of a company's account, under its settings, and the question before it. */
function CloseAccount({ name, onClose, texts, className, ...props }: Omit<React.ComponentProps<typeof Card>, "children"> & {
  /** The company, named in the question. */
  name: string
  onClose: () => Answer | Promise<Answer>
  texts?: Partial<typeof CLOSE_TEXT>
}) {
  const t = { ...CLOSE_TEXT, ...texts }
  const [open, setOpen] = React.useState(false)
  /* Where the focus goes back to: under React 18 the stock Button takes no ref, so Radix does not know its trigger. */
  const from = React.useRef<HTMLDivElement>(null)
  const { busy, refused, setRefused, ask } = useAnswer(t.failed)
  return (
    <Card className={cn("max-w-2xl", className)} {...props}>
      <CardHeader><CardTitle>{t.title}</CardTitle></CardHeader>
      <CardContent className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-muted-foreground text-sm">{t.description}</p>
        {/* While it runs the question stays: it can't be taken back. */}
        <AlertDialog open={open} onOpenChange={(to) => { if (busy) return; setOpen(to); setRefused(null) }}>
          <div ref={from} className="ml-auto"><AlertDialogTrigger asChild><Button variant="destructive" className="h-10 px-4"><Trash2Icon data-icon="inline-start" aria-hidden="true" />{t.close}</Button></AlertDialogTrigger></div>
          <AlertDialogContent onCloseAutoFocus={(e) => { e.preventDefault(); from.current?.querySelector("button")?.focus() }}>
            <AlertDialogHeader>
              <AlertDialogTitle>{t.question(name)}</AlertDialogTitle>
              <AlertDialogDescription>{t.warning}</AlertDialogDescription>
              {refused ? <p role="alert" className="text-destructive text-sm">{refused.text}</p> : null}
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel aria-disabled={busy || undefined} className="aria-disabled:opacity-50">{t.keep}</AlertDialogCancel>
              <AlertDialogAction variant="destructive" aria-disabled={busy || undefined} className="aria-disabled:opacity-50" onClick={(e) => { e.preventDefault(); void ask(onClose, () => setOpen(false)) }}>
                {busy ? <Spinner data-icon="inline-start" aria-hidden="true" /> : <Trash2Icon data-icon="inline-start" aria-hidden="true" />}{t.close}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  )
}

export { CloseAccount, CompanySettings }
