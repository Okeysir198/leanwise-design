"use client"

import * as React from "react"
import { SendIcon, Trash2Icon, Undo2Icon, UserPlusIcon, XIcon } from "lucide-react"

import { useAnswer, type Answer } from "./use-answer"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

type Person = {
  id: string
  email: string
  /** Not known before an invitation is accepted. */
  name?: string
  initials?: string
  /** The `id` of a role. */
  role: string
  /** Invited, not here yet. */
  waiting?: boolean
  /** The person who looks at the page: their own row has nothing to press. */
  you?: boolean
}
/* `may`: what the role is for, in one sentence, under the choice in the invitation. */
type PersonRole = { id: string; label: string; may?: string }

const TEXT = {
  count: (n: number) => (n === 1 ? "1 person" : `${n} people`),
  invite: "Invite",
  inviteTitle: "Invite a person",
  email: "Email",
  placeholder: "name@company.com",
  role: "Role",
  roleOf: (name: string) => `Role of ${name}`,
  send: "Send invitation",
  cancel: "Cancel",
  close: "Close",
  invited: "Invited",
  withdraw: "Withdraw",
  remove: "Remove",
  you: "you",
  incomplete: "This address is not complete.",
  here: "This person is already here.",
  failed: "That did not work. Please try again.",
}
type PeopleTexts = typeof TEXT

/* A role that is not in `roles`, an old one or the owner's, is shown as it is and can't be chosen. */
function RoleSelect({ roles, value, ...props }: Omit<React.ComponentProps<typeof NativeSelect>, "value"> & { roles: PersonRole[]; value: string }) {
  return (
    <NativeSelect value={value} {...props}>
      {roles.some((r) => r.id === value) ? null : <NativeSelectOption value={value} disabled>{value}</NativeSelectOption>}
      {roles.map(({ id, label }) => <NativeSelectOption key={id} value={id}>{label}</NativeSelectOption>)}
    </NativeSelect>
  )
}

function Invite({ people, roles, defaultRole, onInvite, t }: Pick<PeopleListProps, "people" | "roles" | "defaultRole" | "onInvite"> & { t: PeopleTexts }) {
  const id = React.useId()
  const form = React.useRef<HTMLFormElement>(null)
  /* Where the focus goes back to: under React 18 the stock Button takes no ref, so Radix does not know its trigger. */
  const from = React.useRef<HTMLDivElement>(null)
  const [open, setOpen] = React.useState(false)
  const [picked, setPicked] = React.useState<string | undefined>()
  /* What is wrong with the address, found here. An object, so the same twice moves the focus twice. */
  const [wrong, setWrong] = React.useState<{ text: string } | null>(null)
  const { busy, refused, setRefused, ask } = useAnswer(t.failed)
  React.useEffect(() => { if (wrong) form.current?.querySelector("input")?.focus() }, [wrong])
  const role = roles.find((r) => r.id === picked) ?? roles.find((r) => r.id === defaultRole) ?? roles.at(-1)
  /* While it is sent the dialog stays: its answer must be seen. */
  const show = (to: boolean) => {
    if (busy) return
    setOpen(to)
    setPicked(undefined)
    setWrong(null)
    setRefused(null)
  }
  const send = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (busy || !role) return
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim().toLowerCase()
    setRefused(null)
    if (!/^\S+@\S+\.\S+$/.test(email)) return setWrong({ text: t.incomplete })
    if (people.some((p) => !p.waiting && p.email.toLowerCase() === email)) return setWrong({ text: t.here })
    setWrong(null)
    void ask(() => onInvite({ email, role: role.id }), () => setOpen(false))
  }
  return (
    <Dialog open={open} onOpenChange={show}>
      <div ref={from}><DialogTrigger asChild><Button className="h-10 px-4"><UserPlusIcon data-icon="inline-start" aria-hidden="true" />{t.invite}</Button></DialogTrigger></div>
      <DialogContent aria-describedby={undefined} showCloseButton={false} onCloseAutoFocus={(e) => { e.preventDefault(); from.current?.querySelector("button")?.focus() }}>
        <DialogHeader><DialogTitle>{t.inviteTitle}</DialogTitle></DialogHeader>
        <form ref={form} method="post" noValidate onSubmit={send} className="grid gap-4">
          <FieldGroup className="gap-4">
            <Field data-invalid={wrong ? true : undefined}>
              <FieldLabel htmlFor={`${id}-email`}>{t.email}</FieldLabel>
              <Input id={`${id}-email`} name="email" type="email" autoComplete="off" className="h-11 md:h-10" placeholder={t.placeholder} aria-invalid={wrong ? true : undefined} aria-describedby={wrong ? `${id}-error` : undefined} />
              {wrong ? <FieldError id={`${id}-error`}>{wrong.text}</FieldError> : null}
            </Field>
            {role ? (
              <Field>
                <FieldLabel htmlFor={`${id}-role`}>{t.role}</FieldLabel>
                <RoleSelect roles={roles} id={`${id}-role`} className="w-full" value={role.id} onChange={(e) => setPicked(e.target.value)} aria-describedby={role.may ? `${id}-may` : undefined} />
                {role.may ? <FieldDescription id={`${id}-may`}>{role.may}</FieldDescription> : null}
              </Field>
            ) : null}
          </FieldGroup>
          {refused ? <p role="alert" className="text-destructive text-sm">{refused.text}</p> : null}
          <DialogFooter>
            <DialogClose asChild><Button type="button" variant="outline" aria-disabled={busy || undefined} className="aria-disabled:opacity-50">{t.cancel}</Button></DialogClose>
            <Button type="submit" aria-disabled={busy || !role || undefined} className="aria-disabled:opacity-50">{busy ? <Spinner data-icon="inline-start" aria-hidden="true" /> : <SendIcon data-icon="inline-start" aria-hidden="true" />}{t.send}</Button>
          </DialogFooter>
        </form>
        {/* The stock one, with a name in the app's language. */}
        <DialogClose asChild><Button type="button" variant="ghost" size="icon-sm" className="absolute top-2 right-2" aria-label={t.close}><XIcon aria-hidden="true" /></Button></DialogClose>
      </DialogContent>
    </Dialog>
  )
}

function PersonRow({ person: p, roles, onRoleChange, onRemove, onWithdraw, list, t }: Pick<PeopleListProps, "roles" | "onRoleChange" | "onRemove" | "onWithdraw"> & { person: Person; list: React.RefObject<HTMLDivElement | null>; t: PeopleTexts }) {
  const { busy, refused, ask } = useAnswer(t.failed)
  /* The new role stands in the field while the app is asked, the old one again after a no. The arrow keys choose
     each role they pass: what is chosen meanwhile is asked next, so the last choice is the one that counts. */
  const wanted = React.useRef<string | null>(null)
  const [next, setNext] = React.useState<string | null>(null)
  const row = React.useRef<HTMLDivElement>(null)
  /* A row that leaves with the focus hands it to the list, so the next Tab goes on from here. */
  React.useLayoutEffect(() => {
    const el = row.current
    /* `list` is read as the row leaves: it is still empty when the first rows arrive. */
    return () => { if (el?.contains(document.activeElement)) list.current?.focus({ preventScroll: true }) }
  }, [list])
  const role = roles.find((r) => r.id === p.role)?.label ?? p.role
  const change = async (to: string) => {
    const asking = wanted.current !== null
    if (busy && !asking) return
    wanted.current = to
    setNext(to)
    if (asking) return
    try {
      await ask(async () => {
        for (;;) {
          const sent = wanted.current!
          const no = await onRoleChange(p, sent)
          if (wanted.current === sent) return no
        }
      })
    } finally {
      wanted.current = null
      setNext(null)
    }
  }
  const press = { type: "button", variant: "ghost", size: "sm", "aria-disabled": busy || undefined } as const
  const button = "aria-disabled:opacity-50 max-md:ml-auto max-md:min-h-11"
  return (
    <div ref={row} role="listitem">
      <Item className="px-0">
        <ItemMedia><Avatar className="size-10"><AvatarFallback className="bg-secondary text-secondary-foreground text-xs font-semibold">{p.initials ?? p.name?.charAt(0) ?? "@"}</AvatarFallback></Avatar></ItemMedia>
        <ItemContent className="min-w-0">
          <ItemTitle className="max-w-full text-base"><span className="truncate">{p.name ?? p.email}</span></ItemTitle>
          <ItemDescription className="truncate">{p.name ? p.email : role}</ItemDescription>
        </ItemContent>
        {p.waiting ? <Badge className="bg-warning-soft text-warning-soft-foreground self-start md:self-center">{t.invited}</Badge> : null}
        <ItemActions className="max-md:basis-full max-md:pl-12.5">
          {p.waiting ? <Button {...press} className={button} onClick={() => void ask(() => onWithdraw(p))}><Undo2Icon data-icon="inline-start" aria-hidden="true" />{t.withdraw}</Button>
            : p.you ? <span className="text-muted-foreground text-sm">{role}, {t.you}</span> : (
              <>
                <RoleSelect roles={roles} size="sm" value={next ?? p.role} aria-label={t.roleOf(p.name ?? p.email)} onChange={(e) => void change(e.target.value)} />
                <Button {...press} className={cn(button, "text-destructive")} onClick={() => void ask(() => onRemove(p))}><Trash2Icon data-icon="inline-start" aria-hidden="true" />{t.remove}</Button>
              </>
            )}
        </ItemActions>
        {refused ? <p role="alert" className="text-destructive basis-full pl-12.5 text-sm">{refused.text}</p> : null}
      </Item>
    </div>
  )
}

type PeopleListProps = Omit<React.ComponentProps<"div">, "title" | "children"> & {
  /** The page's <h1>. */
  title: React.ReactNode
  /** Who is here, then who is only invited. */
  people: Person[]
  roles: PersonRole[]
  /** The role an invitation starts with; the last of `roles` without it. */
  defaultRole?: string
  onInvite: (invitation: { email: string; role: string }) => Answer | Promise<Answer>
  onRoleChange: (person: Person, role: string) => Answer | Promise<Answer>
  onRemove: (person: Person) => Answer | Promise<Answer>
  onWithdraw: (person: Person) => Answer | Promise<Answer>
  texts?: Partial<PeopleTexts>
}

/* The page of who works in the company: invite someone, change a role, remove a person, withdraw an
   invitation. The app does each request and has the new `people` in place before it answers; an answer in words is a no, shown where
   it was asked. The app also checks every request on its server: a missing button protects nothing. */
function PeopleList({ title, people, roles, defaultRole, onInvite, onRoleChange, onRemove, onWithdraw, texts, className, ...props }: PeopleListProps) {
  const t = { ...TEXT, ...texts }
  const list = React.useRef<HTMLDivElement>(null)
  return (
    <div data-slot="people-list" className={cn("flex flex-col gap-4 md:gap-6", className)} {...props}>
      <div className="flex items-center justify-between gap-4">
        {title}
        <p className="text-muted-foreground md:hidden">{t.count(people.length)}</p>
        <Invite people={people} roles={roles} defaultRole={defaultRole} onInvite={onInvite} t={t} />
      </div>
      <Card>
        <CardContent>
          <div ref={list} tabIndex={-1} className="outline-none">
            <ItemGroup className="item-rows">
              {people.map((p) => <PersonRow key={p.id} person={p} roles={roles} onRoleChange={onRoleChange} onRemove={onRemove} onWithdraw={onWithdraw} list={list} t={t} />)}
            </ItemGroup>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export { PeopleList, type PeopleTexts, type Person, type PersonRole }
