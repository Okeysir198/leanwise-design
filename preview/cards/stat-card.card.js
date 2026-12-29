/* GENERATED from stat-card.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const {
    StatCard,
    StatChange,
    HexGauge,
    FeatureCard,
    Meter,
    HexMark,
    Card,
    CardHeader,
    CardTitle,
    CardContent,
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableHead,
    TableCell,
    Badge,
    FileTextIcon,
    UsersIcon
  } = window.LeanWiseDesign_f2d907;
  const ROWS = [["Oak chair", 12, 100, "good"], ["Side table", 8, 88, "good"], ["Drawer cabinet", 5, 60, "bad"]];
  lwCard("Statistic cards", "One filled card for the number that matters most, white ones for the rest.", /* @__PURE__ */ React.createElement("div", { className: "flex flex-col gap-6" }, /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-4 lg:grid-cols-3" }, /* @__PURE__ */ React.createElement(FeatureCard, { className: "col-span-2 lg:col-span-1 lg:row-span-2" }, /* @__PURE__ */ React.createElement(HexGauge, { value: 94, label: "Pass rate: 94 percent" }, /* @__PURE__ */ React.createElement("span", { className: "text-5xl font-semibold tracking-tight tabular-nums" }, "94%")), /* @__PURE__ */ React.createElement("p", { className: "text-lg font-semibold" }, "Pass rate")), /* @__PURE__ */ React.createElement(StatCard, { label: "Lots inspected", value: "36", icon: /* @__PURE__ */ React.createElement(FileTextIcon, null), trend: [22, 25, 24, 30, 28, 33, 36], change: { children: "6 more", direction: "up", tone: "good" } }), /* @__PURE__ */ React.createElement(StatCard, { label: "Failed", value: "2", icon: /* @__PURE__ */ React.createElement(FileTextIcon, null), trend: [6, 5, 7, 4, 5, 3, 2], change: { children: "3 fewer", direction: "down", tone: "good" } }), /* @__PURE__ */ React.createElement(StatCard, { label: "Time to approve", value: "1.8", unit: "h", icon: /* @__PURE__ */ React.createElement(UsersIcon, null), trend: [1.2, 1.1, 1.4, 1.3, 1.6, 1.5, 1.8], change: { children: "0.6 longer", direction: "up", tone: "bad" } }), /* @__PURE__ */ React.createElement(StatCard, { label: "Claims", value: "25", unit: "%", note: "3 of 12 lots", icon: /* @__PURE__ */ React.createElement(UsersIcon, null), trend: [20, 22, 21, 25, 24, 25, 25], change: { children: "Near the limit", tone: "warn" } })), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-4 lg:grid-cols-3" }, /* @__PURE__ */ React.createElement(StatCard, { label: "Credits used", value: "3.100", unit: "of 10.000", meter: 31, note: "Renews 1 January", icon: /* @__PURE__ */ React.createElement(FileTextIcon, null) }), /* @__PURE__ */ React.createElement(StatCard, { label: "Pages today", value: "164", unit: "of 200", meter: 82, tone: "warn", note: ["36 left today", "12 credited back"], icon: /* @__PURE__ */ React.createElement(FileTextIcon, null) }), /* @__PURE__ */ React.createElement(StatCard, { label: "Storage", value: "5,4", unit: "of 5 GB", meter: 108, tone: "bad", status: /* @__PURE__ */ React.createElement(Badge, { variant: "destructive" }, "Exceeded"), icon: /* @__PURE__ */ React.createElement(UsersIcon, null) })), /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardHeader, null, /* @__PURE__ */ React.createElement(CardTitle, null, "By product")), /* @__PURE__ */ React.createElement(CardContent, { className: "px-0" }, /* @__PURE__ */ React.createElement(Table, null, /* @__PURE__ */ React.createElement(TableHeader, null, /* @__PURE__ */ React.createElement(TableRow, null, /* @__PURE__ */ React.createElement(TableHead, null, "Product"), /* @__PURE__ */ React.createElement(TableHead, { className: "text-right" }, "Lots"), /* @__PURE__ */ React.createElement(TableHead, null, "Passed"), /* @__PURE__ */ React.createElement(TableHead, null, "Change"))), /* @__PURE__ */ React.createElement(TableBody, null, ROWS.map(([name, lots, rate, tone]) => /* @__PURE__ */ React.createElement(TableRow, { key: name }, /* @__PURE__ */ React.createElement(TableCell, null, /* @__PURE__ */ React.createElement("span", { className: "flex items-center gap-3 font-medium" }, /* @__PURE__ */ React.createElement(HexMark, { "aria-hidden": "true", tone: tone === "bad" ? "alert" : "brand" }, /* @__PURE__ */ React.createElement(FileTextIcon, null)), name)), /* @__PURE__ */ React.createElement(TableCell, { className: "text-right" }, lots), /* @__PURE__ */ React.createElement(TableCell, null, /* @__PURE__ */ React.createElement(Meter, { value: rate, tone, className: "max-w-60" })), /* @__PURE__ */ React.createElement(TableCell, null, /* @__PURE__ */ React.createElement(StatChange, { direction: tone === "bad" ? "down" : "up", tone }, "4"))))))))));
})();
