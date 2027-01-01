"use client"

import * as React from "react"
import { FileIcon, FolderOpenIcon, UploadIcon, XIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { Progress } from "@/components/ui/progress"

type FileUploadProps = Omit<React.ComponentProps<"div">, "onChange"> & {
  value: File[]
  onValueChange: (files: File[]) => void
  /** As on a file input: ".xlsx,application/pdf". A dropped file has to match it; name the endings, as some systems give a file no type. */
  accept?: string
  multiple?: boolean
  disabled?: boolean
  /** Bytes. Larger files are left out and reported through onReject. */
  maxSize?: number
  /** Files left out, once per reason: too large, or dropped and not in `accept`. */
  onReject?: (files: File[], reason: "size" | "type") => void
  /** Upload percentage per file, by index into value. */
  progress?: (number | undefined)[]
  label?: React.ReactNode
  hint?: React.ReactNode
  browseLabel?: React.ReactNode
  browseVariant?: React.ComponentProps<typeof Button>["variant"]
  browseSize?: React.ComponentProps<typeof Button>["size"]
  /** "row" in a form or a card with other fields: the drop zone on one line, the button at the right. Off for a
      phone or a narrow place: the browse button and the hint alone, without `label`. */
  dropzone?: boolean | "row"
  /** Accessible names, from the file's name. */
  removeLabel?: (name: string) => string
  uploadingLabel?: (name: string) => string
}

const formatSize = (n: number) =>
  n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(1)} MB`

/* What the browser's own file dialog goes by: endings and types, and nothing else. */
const matches = (file: File, accept = "") => {
  const kinds = accept.toLowerCase().split(",").map((k) => k.trim()).filter((k) => k.startsWith(".") || k.includes("/"))
  const [name, type] = [file.name.toLowerCase(), file.type.toLowerCase()]
  return !kinds.length || kinds.some((k) => k === "*/*" || (k.startsWith(".") ? name.endsWith(k) : k.endsWith("/*") ? type.startsWith(k.slice(0, -1)) : type === k))
}

function FileUpload({
  value,
  onValueChange,
  accept,
  multiple = false,
  disabled = false,
  maxSize,
  onReject,
  progress,
  label = "Drop files here or browse",
  hint,
  browseLabel = "Browse",
  browseVariant = "outline",
  browseSize = "sm",
  dropzone = true,
  removeLabel = (name) => `Remove ${name}`,
  uploadingLabel = (name) => `Uploading ${name}`,
  className,
  ...props
}: FileUploadProps) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = React.useState(false)

  /* Text or a link dropped here brings no file; what was chosen stays, also when no new file is good. */
  const add = (files: File[]) => {
    const large = files.filter((f) => maxSize && f.size > maxSize)
    if (large.length) onReject?.(large, "size")
    const ok = files.filter((f) => !large.includes(f))
    if (ok.length) onValueChange(multiple ? [...value, ...ok] : ok.slice(0, 1))
  }

  const row = dropzone === "row"
  const browse = (
    <Button type="button" variant={browseVariant} size={browseSize} disabled={disabled} onClick={() => inputRef.current?.click()}>
      <FolderOpenIcon data-icon="inline-start" aria-hidden="true" />{browseLabel}
    </Button>
  )

  return (
    <div data-slot="file-upload" className={cn("grid gap-2", className)} {...props}>
      {dropzone ? (
        <Empty
          data-slot="file-upload-dropzone"
          data-dragging={dragging || undefined}
          data-disabled={disabled || undefined}
          onDragOver={(e) => {
            e.preventDefault()
            if (!disabled) setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragging(false)
            if (disabled) return
            const files = Array.from(e.dataTransfer.files)
            const other = files.filter((f) => !matches(f, accept))
            if (other.length) onReject?.(other, "type")
            add(files.filter((f) => !other.includes(f)))
          }}
          className={cn("border data-[dragging]:border-primary data-[dragging]:bg-accent data-[disabled]:opacity-50", row ? "flex-row flex-wrap justify-start gap-x-3 gap-y-2 p-3 text-left" : "md:p-6")}
        >
          {row ? (
            <>
              <UploadIcon aria-hidden="true" className="text-muted-foreground size-4 shrink-0" />
              <div className="min-w-0 flex-1 basis-40 text-sm">
                <p className="font-medium">{label}</p>
                {hint != null && <p className="text-muted-foreground">{hint}</p>}
              </div>
              <div className="ml-auto">{browse}</div>
            </>
          ) : (
            <>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <UploadIcon />
                </EmptyMedia>
                <EmptyTitle>{label}</EmptyTitle>
                {hint != null && <EmptyDescription>{hint}</EmptyDescription>}
              </EmptyHeader>
              <EmptyContent>{browse}</EmptyContent>
            </>
          )}
        </Empty>
      ) : (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {hint != null && <p className="text-sm text-muted-foreground">{hint}</p>}
          <div className="ml-auto">{browse}</div>
        </div>
      )}
      {/* Beside both layouts, so a change of `dropzone` keeps an open file dialog's input. */}
      <input
        ref={inputRef}
        type="file"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(e) => {
          add(Array.from(e.target.files ?? []))
          e.target.value = ""
        }}
      />
      {value.length > 0 && (
        <ItemGroup data-slot="file-upload-list" className="gap-2">
          {value.map((file, i) => {
            const pct = progress?.[i]
            return (
              <Item key={`${file.name}-${i}`} role="listitem" variant="outline" size="sm">
                <ItemMedia variant="icon">
                  <FileIcon />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{file.name}</ItemTitle>
                  <ItemDescription className="tabular-nums">
                    {formatSize(file.size)}
                    {pct != null && pct < 100 && ` · ${pct}%`}
                  </ItemDescription>
                  {pct != null && pct < 100 && <Progress value={pct} aria-label={uploadingLabel(file.name)} />}
                </ItemContent>
                <ItemActions>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    aria-label={removeLabel(file.name)}
                    disabled={disabled}
                    onClick={() => onValueChange(value.filter((_, j) => j !== i))}
                  >
                    <XIcon />
                  </Button>
                </ItemActions>
              </Item>
            )
          })}
        </ItemGroup>
      )}
    </div>
  )
}

export { FileUpload, type FileUploadProps }
