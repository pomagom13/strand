import { useState } from 'react';
import type { ReactNode } from 'react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  Checkbox,
  Dialog,
  Select,
  Skeleton,
  Switch,
  Tab,
  Table,
  TabList,
  TabPanel,
  Tabs,
  Textarea,
  TextField,
  Tooltip,
  useToast,
} from '@strand/react';
import type { PropRow } from '../components/PropsTable';
import type { TableColumn, TableSort } from '@strand/react';

export interface Example {
  title: string;
  code: string;
  layout?: 'row' | 'stack' | 'grid';
  render: () => ReactNode;
}

export interface ComponentDoc {
  slug: string;
  name: string;
  summary: string;
  props: PropRow[];
  examples: Example[];
  a11y: string[];
  keyboard?: Array<{ keys: string; action: string }>;
}

function DialogExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Delete project</Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Delete this project?"
        description="The project and its 14 deployments are removed for everyone. This cannot be undone."
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={() => setOpen(false)}>
              Delete project
            </Button>
          </>
        }
      />
    </>
  );
}

function ToastExample() {
  const { toast } = useToast();
  return (
    <>
      <Button
        variant="secondary"
        onClick={() =>
          toast({ title: 'Deployment queued', description: 'Building strand-docs from main.', tone: 'success' })
        }
      >
        Queue a deployment
      </Button>
      <Button
        variant="ghost"
        onClick={() => toast({ title: 'Connection lost', description: 'Retrying in 5 seconds.', tone: 'danger' })}
      >
        Trigger a failure
      </Button>
    </>
  );
}

function TabsExample() {
  const [value, setValue] = useState('overview');
  return (
    <Tabs value={value} onValueChange={setValue}>
      <TabList label="Project sections">
        <Tab value="overview">Overview</Tab>
        <Tab value="deploys">Deployments</Tab>
        <Tab value="settings">Settings</Tab>
      </TabList>
      <TabPanel value="overview">Three services, one edge worker, and a build that takes 41 seconds.</TabPanel>
      <TabPanel value="deploys">
        Every push to main deploys. Rollback is one click and keeps the previous build warm.
      </TabPanel>
      <TabPanel value="settings">
        Environment variables are scoped per branch, so previews cannot read production secrets.
      </TabPanel>
    </Tabs>
  );
}

function SwitchExample() {
  const [on, setOn] = useState(true);
  return (
    <div style={{ display: 'grid', gap: 'var(--strand-space-12)' }}>
      <Switch checked={on} onCheckedChange={setOn} label="Send a summary when the build finishes" />
      <Switch checked={!on} onCheckedChange={(next) => setOn(!next)} label="Notify on failure only" size="sm" />
    </div>
  );
}

function CheckboxExample() {
  const [checked, setChecked] = useState({ a: true, b: false });
  return (
    <div style={{ display: 'grid', gap: 'var(--strand-space-12)' }}>
      <Checkbox
        label="Require approval before production deploys"
        hint="Applies to every branch except main."
        checked={checked.a}
        onChange={(event) => setChecked({ ...checked, a: event.target.checked })}
      />
      <Checkbox
        label="Include preview URLs in pull requests"
        checked={checked.b}
        onChange={(event) => setChecked({ ...checked, b: event.target.checked })}
      />
    </div>
  );
}

function TextareaExample() {
  const [notes, setNotes] = useState('Fixed focus loss when a dialog closed from the keyboard.');
  return (
    <Textarea
      label="Release notes"
      maxLength={140}
      showCount
      value={notes}
      onChange={(event) => setNotes(event.target.value)}
    />
  );
}


interface MemberRow {
  id: string;
  name: string;
  email: string;
  role: string;
}

const MEMBERS: MemberRow[] = [
  { id: 'm1', name: 'Nadia Rahman', email: 'nadia@northwind.example', role: 'Owner' },
  { id: 'm2', name: 'Ibrahim Saleh', email: 'ibrahim@northwind.example', role: 'Admin' },
  { id: 'm3', name: 'Priya Menon', email: 'priya@northwind.example', role: 'Editor' },
];

function TableExample() {
  const [sort, setSort] = useState<TableSort>({ key: 'member', direction: 'ascending' });
  const rows = [...MEMBERS].sort((a, b) => {
    const direction = sort.direction === 'ascending' ? 1 : -1;
    if (sort.key === 'role') return a.role.localeCompare(b.role) * direction;
    return a.name.localeCompare(b.name) * direction;
  });

  const columns: Array<TableColumn<MemberRow>> = [
    {
      key: 'member',
      header: 'Member',
      sortable: true,
      render: (member) => (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--strand-space-8)' }}>
          <Avatar name={member.name} size="sm" />
          <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.3 }}>
            <span style={{ color: 'var(--strand-color-text)', fontWeight: 500 }}>{member.name}</span>
            <span style={{ fontSize: 12, color: 'var(--strand-color-text-muted)' }}>{member.email}</span>
          </span>
        </span>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      sortable: true,
      width: '140px',
      render: (member) => <Badge tone={member.role === 'Owner' ? 'accent' : 'neutral'}>{member.role}</Badge>,
    },
  ];

  return (
    <Table
      columns={columns}
      rows={rows}
      getRowId={(row) => row.id}
      caption="Workspace members"
      sort={sort}
      onSortChange={setSort}
      emptyState="No members yet."
    />
  );
}

export const components: ComponentDoc[] = [
  {
    slug: 'button',
    name: 'Button',
    summary: 'The primary action. Four variants, three sizes, and a loading state that keeps focus.',
    props: [
      {
        name: 'variant',
        type: "'primary' | 'secondary' | 'ghost' | 'danger'",
        default: "'primary'",
        description: 'Visual weight. One primary action per view.',
      },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Height 30 / 36 / 44px.' },
      {
        name: 'loading',
        type: 'boolean',
        default: 'false',
        description: 'Shows a spinner and ignores activation without moving focus.',
      },
      {
        name: 'leadingIcon / trailingIcon',
        type: 'ReactNode',
        default: '—',
        description: 'Decorative icons; hidden from assistive technology.',
      },
      {
        name: 'fullWidth',
        type: 'boolean',
        default: 'false',
        description: 'Fills the container, for narrow layouts.',
      },
    ],
    examples: [
      {
        title: 'Variants',
        code: `<Button>Publish</Button>
<Button variant="secondary">Preview</Button>
<Button variant="ghost">Cancel</Button>
<Button variant="danger">Delete</Button>`,
        render: () => (
          <>
            <Button>Publish</Button>
            <Button variant="secondary">Preview</Button>
            <Button variant="ghost">Cancel</Button>
            <Button variant="danger">Delete</Button>
          </>
        ),
      },
      {
        title: 'Sizes and states',
        code: `<Button size="sm">Small</Button>
<Button size="lg">Large</Button>
<Button loading>Saving</Button>
<Button disabled>Disabled</Button>`,
        render: () => (
          <>
            <Button size="sm">Small</Button>
            <Button size="lg">Large</Button>
            <Button loading>Saving</Button>
            <Button disabled>Disabled</Button>
          </>
        ),
      },
    ],
    a11y: [
      'Loading sets aria-busy and aria-disabled rather than the native disabled attribute, so a button that starts loading keeps keyboard focus instead of dropping it to the page body.',
      'Icons are wrapped in aria-hidden containers: the label alone is the accessible name, so it never reads "publish arrow icon".',
      'Focus is a 2px outline offset by 2px on :focus-visible only, so pointer users do not see a ring they did not ask for.',
    ],
  },
  {
    slug: 'text-field',
    name: 'TextField',
    summary: 'Single-line input with a label, hint and error wired to the control by id.',
    props: [
      { name: 'label', type: 'string', description: 'Required. Rendered as a real <label for>.' },
      { name: 'hint', type: 'string', description: 'Helper text, referenced by aria-describedby.' },
      {
        name: 'error',
        type: 'string',
        description: 'Replaces the hint, sets aria-invalid, and is announced with role="alert".',
      },
      {
        name: 'optional',
        type: 'boolean',
        default: 'false',
        description: 'Adds an "Optional" marker, so required fields stay unmarked.',
      },
      { name: 'size', type: "'sm' | 'md'", default: "'md'", description: '30px or 36px control height.' },
      {
        name: 'leadingIcon',
        type: 'ReactNode',
        default: '—',
        description: 'Decorative, hidden from assistive technology.',
      },
    ],
    examples: [
      {
        title: 'Default, hint and error',
        code: `<TextField label="Workspace name" placeholder="acme" hint="Lowercase letters and hyphens." />
<TextField label="Email" defaultValue="not-an-email" error="Enter a valid email address." />`,
        layout: 'stack',
        render: () => (
          <>
            <TextField label="Workspace name" placeholder="acme" hint="Lowercase letters and hyphens." />
            <TextField label="Email" defaultValue="not-an-email" error="Enter a valid email address." />
            <TextField label="Seat count" optional defaultValue="12" />
          </>
        ),
      },
    ],
    a11y: [
      'The hint and the error both get ids derived from the input id, and the control points at them with aria-describedby. A screen reader reads the label, then the message.',
      'aria-invalid is set only when there is an error, and the message uses role="alert" so it is announced when it appears rather than only on re-focus.',
      'Placeholders never carry information the label does not: placeholder text is not a label and disappears on typing.',
    ],
  },
  {
    slug: 'textarea',
    name: 'Textarea',
    summary: 'Multi-line input with an optional live character count.',
    props: [
      { name: 'label', type: 'string', description: 'Required.' },
      {
        name: 'showCount',
        type: 'boolean',
        default: 'false',
        description: 'Shows "n / max" under the field when maxLength is set.',
      },
      { name: 'rows', type: 'number', default: '4', description: 'Initial height in rows; still resizable.' },
      { name: 'error / hint', type: 'string', default: '—', description: 'Same wiring as TextField.' },
    ],
    examples: [
      {
        title: 'With a character count',
        code: `<Textarea
  label="Release notes"
  maxLength={140}
  showCount
  value={notes}
  onChange={(event) => setNotes(event.target.value)}
/>`,
        layout: 'stack',
        render: () => <TextareaExample />,
      },
    ],
    a11y: [
      'The counter sits in a polite live region so it is announced as it changes, without interrupting the user mid-sentence.',
      'Resize is vertical only, which stops a user from dragging the field over the submit button.',
    ],
  },
  {
    slug: 'select',
    name: 'Select',
    summary: 'A styled native select: type-ahead, touch and screen reader behaviour come from the platform.',
    props: [
      { name: 'options', type: 'SelectOption[]', description: 'Required. value, label, optional disabled.' },
      { name: 'placeholder', type: 'string', default: '—', description: 'Renders an empty first option with that label.' },
      { name: 'label / hint / error / optional', type: 'string | boolean', description: 'Same Field wiring as the other inputs.' },
    ],
    examples: [
      {
        title: 'Region picker',
        code: `<Select
  label="Deploy region"
  placeholder="Choose a region"
  options={[
    { value: 'fra1', label: 'Frankfurt (fra1)' },
    { value: 'iad1', label: 'Washington (iad1)' },
    { value: 'bom1', label: 'Mumbai (bom1)' },
  ]}
/>`,
        layout: 'stack',
        render: () => (
          <Select
            label="Deploy region"
            placeholder="Choose a region"
            options={[
              { value: 'fra1', label: 'Frankfurt (fra1)' },
              { value: 'iad1', label: 'Washington (iad1)' },
              { value: 'bom1', label: 'Mumbai (bom1)' },
            ]}
          />
        ),
      },
    ],
    a11y: [
      'A native select keeps the platform popup, which already handles type-ahead, Escape, arrow keys and mobile pickers. A custom listbox would have to rebuild all of that and usually gets one of them wrong.',
      'The chevron is decorative and pointer-events: none, so the click target is the whole control.',
    ],
  },
  {
    slug: 'checkbox',
    name: 'Checkbox',
    summary: 'A real checkbox input with a custom box, a label, and optional hint or error text.',
    props: [
      { name: 'label', type: 'ReactNode', description: 'Required. The label is the accessible name.' },
      { name: 'hint', type: 'string', default: '—', description: 'Secondary line under the label.' },
      { name: 'error', type: 'string', default: '—', description: 'Sets aria-invalid and is announced.' },
    ],
    examples: [
      {
        title: 'Settings group',
        code: `<Checkbox label="Require approval before production deploys" hint="Applies to every branch except main." />
<Checkbox label="Include preview URLs in pull requests" />`,
        layout: 'stack',
        render: () => <CheckboxExample />,
      },
    ],
    a11y: [
      'The visual box is a styled native input, so Space toggles it, form submission works, and the checked state is exposed without a custom role.',
      'Clicking the label toggles the box because the label is associated by htmlFor, not because of a click handler on a div.',
    ],
    keyboard: [{ keys: 'Space', action: 'Toggles the checkbox' }],
  },
  {
    slug: 'switch',
    name: 'Switch',
    summary: 'An on/off control for settings that apply immediately, without a save button.',
    props: [
      { name: 'checked', type: 'boolean', description: 'Required. Controlled state.' },
      { name: 'onCheckedChange', type: '(checked: boolean) => void', description: 'Required.' },
      {
        name: 'label',
        type: 'string',
        description: 'Required. Visible label, or the accessible name when showLabel is false.',
      },
      { name: 'showLabel', type: 'boolean', default: 'true', description: 'Set false when a visible label sits elsewhere.' },
      { name: 'size', type: "'sm' | 'md'", default: "'md'", description: '34px or 42px track.' },
    ],
    examples: [
      {
        title: 'Settings',
        code: `<Switch checked={on} onCheckedChange={setOn} label="Send a summary when the build finishes" />`,
        layout: 'stack',
        render: () => <SwitchExample />,
      },
    ],
    a11y: [
      'Built on <button role="switch" aria-checked>, so Space and Enter both toggle it and the state is announced as "on" or "off" rather than as a pressed button.',
      'The thumb is aria-hidden: the state is carried by aria-checked, not by the position of a decoration.',
    ],
    keyboard: [
      { keys: 'Space', action: 'Toggles' },
      { keys: 'Enter', action: 'Toggles' },
    ],
  },
  {
    slug: 'badge',
    name: 'Badge',
    summary: 'A short status label with an optional dot, so colour is never the only signal.',
    props: [
      {
        name: 'tone',
        type: "'neutral' | 'accent' | 'success' | 'warning' | 'danger'",
        default: "'neutral'",
        description: 'Semantic colour pair, AA contrast on its own background.',
      },
      { name: 'dot', type: 'boolean', default: 'false', description: 'Adds a status dot before the label.' },
    ],
    examples: [
      {
        title: 'Statuses',
        code: `<Badge dot tone="success">Live</Badge>
<Badge dot tone="warning">Building</Badge>
<Badge dot tone="danger">Failed</Badge>
<Badge tone="accent">Beta</Badge>`,
        render: () => (
          <>
            <Badge dot tone="success">Live</Badge>
            <Badge dot tone="warning">Building</Badge>
            <Badge dot tone="danger">Failed</Badge>
            <Badge tone="accent">Beta</Badge>
            <Badge>Draft</Badge>
          </>
        ),
      },
    ],
    a11y: [
      'Every badge keeps its text: colour alone never carries the meaning, which matters for the roughly one in twelve men with a colour vision deficiency.',
      'Uppercase is applied with CSS text-transform, so the underlying text stays readable in the accessibility tree and in copy-paste.',
    ],
  },
  {
    slug: 'card',
    name: 'Card',
    summary: 'A surface for grouping related content, with optional interactive hover treatment.',
    props: [
      {
        name: 'padding',
        type: "'none' | 'sm' | 'md' | 'lg'",
        default: "'md'",
        description: '12 / 20 / 32px inner padding.',
      },
      {
        name: 'interactive',
        type: 'boolean',
        default: 'false',
        description: 'Hover elevation and a focus ring on focus-within.',
      },
    ],
    examples: [
      {
        title: 'Content card',
        code: `<Card>
  <CardHeader>
    <CardTitle>Edge caching</CardTitle>
    <Badge dot tone="success">Live</Badge>
  </CardHeader>
  <CardBody>Static assets are served from 300 locations. Cache hits cost nothing.</CardBody>
</Card>`,
        layout: 'stack',
        render: () => (
          <Card>
            <CardHeader>
              <CardTitle>Edge caching</CardTitle>
              <Badge dot tone="success">
                Live
              </Badge>
            </CardHeader>
            <CardBody>Static assets are served from 300 locations. Cache hits cost nothing.</CardBody>
          </Card>
        ),
      },
    ],
    a11y: [
      'An interactive card uses :focus-within rather than a click handler on the container, so the link or button inside stays the only interactive element and Tab reaches it once.',
    ],
  },
  {
    slug: 'avatar',
    name: 'Avatar',
    summary: 'A person or team mark that falls back to initials when there is no image.',
    props: [
      { name: 'name', type: 'string', description: 'Required. Used for initials and the hover title.' },
      { name: 'src', type: 'string', default: '—', description: 'Image URL. Falls back to initials if it fails to load.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: '24 / 32 / 44px.' },
    ],
    examples: [
      {
        title: 'Sizes',
        code: `<Avatar name="Nadia Rahman" size="sm" />
<Avatar name="Nadia Rahman" />
<Avatar name="Nadia Rahman" size="lg" />`,
        render: () => (
          <>
            <Avatar name="Nadia Rahman" size="sm" />
            <Avatar name="Nadia Rahman" />
            <Avatar name="Nadia Rahman" size="lg" />
            <Avatar name="Ops team" size="lg" />
          </>
        ),
      },
    ],
    a11y: [
      "Decorative by default: the avatar is aria-hidden and the person's name is expected to be in the surrounding text. This avoids the name being read twice.",
      'When an avatar is the only label for a control, give the control its own accessible name instead of relying on the image.',
    ],
  },
  {
    slug: 'skeleton',
    name: 'Skeleton',
    summary: 'A loading placeholder for content whose shape is already known.',
    props: [
      {
        name: 'width / height',
        type: 'string',
        default: "'100%' / '12px'",
        description: 'Any CSS length.',
      },
      { name: 'radius', type: "'xs' | 'sm' | 'md' | 'full'", default: "'sm'", description: 'Corner treatment.' },
    ],
    examples: [
      {
        title: 'Loading a list',
        code: `<div aria-busy="true" aria-live="polite">
  <span className="visually-hidden">Loading deployments</span>
  <Skeleton width="60%" />
  <Skeleton width="40%" />
</div>`,
        layout: 'stack',
        render: () => (
          <div style={{ display: 'grid', gap: 8 }} aria-busy="true">
            <Skeleton width="60%" height="14px" />
            <Skeleton width="40%" />
            <Skeleton width="72%" />
          </div>
        ),
      },
    ],
    a11y: [
      'Hidden from assistive technology. The container that is loading carries aria-busy and a visually hidden status line, so a screen reader hears "Loading deployments" once instead of a row of anonymous boxes.',
      'The shimmer stops under prefers-reduced-motion, because the animation tokens collapse to 0ms and the keyframes are never reached.',
    ],
  },
  {
    slug: 'dialog',
    name: 'Dialog',
    summary: 'A modal that moves focus in, traps it, and returns it to the trigger on close.',
    props: [
      { name: 'open', type: 'boolean', description: 'Required. Mounts the dialog into a portal when true.' },
      {
        name: 'onClose',
        type: '() => void',
        description: 'Required. Called by Escape, the close button and the backdrop.',
      },
      { name: 'title / description', type: 'string', description: 'Wired to aria-labelledby and aria-describedby.' },
      { name: 'footer', type: 'ReactNode', default: '—', description: 'Action row, right aligned.' },
      {
        name: 'closeOnBackdropClick',
        type: 'boolean',
        default: 'true',
        description: 'Turn off for destructive flows.',
      },
    ],
    examples: [
      {
        title: 'Confirmation',
        code: `<Dialog
  open={open}
  onClose={() => setOpen(false)}
  title="Delete this project?"
  description="The project and its 14 deployments are removed for everyone. This cannot be undone."
  footer={<><Button variant="secondary" onClick={close}>Cancel</Button>
          <Button variant="danger" onClick={close}>Delete project</Button></>}
/>`,
        render: () => <DialogExample />,
      },
    ],
    a11y: [
      'aria-modal="true" plus a focus trap: Tab and Shift+Tab cycle inside the dialog, and the first focusable element receives focus on open.',
      'Focus returns to whatever was focused before the dialog opened, so closing it does not dump the user at the top of the page.',
      'Escape closes, but the key handler stops propagation so it does not also close a parent popover.',
      'Body scroll is locked while open and restored from the previous value, not set to a hard-coded default.',
    ],
    keyboard: [
      { keys: 'Escape', action: 'Closes the dialog' },
      { keys: 'Tab / Shift+Tab', action: 'Cycles within the dialog' },
    ],
  },
  {
    slug: 'tabs',
    name: 'Tabs',
    summary: 'A tab list with roving tabindex and arrow-key navigation, and panels tied to their tabs.',
    props: [
      {
        name: 'value / onValueChange',
        type: 'string / (value: string) => void',
        description: 'Required. Controlled selection.',
      },
      {
        name: 'orientation',
        type: "'horizontal' | 'vertical'",
        default: "'horizontal'",
        description: 'Switches the arrow keys and layout.',
      },
      { name: 'TabList label', type: 'string', description: 'Required. The tab list needs its own accessible name.' },
    ],
    examples: [
      {
        title: 'Project sections',
        code: `<Tabs value={value} onValueChange={setValue}>
  <TabList label="Project sections">
    <Tab value="overview">Overview</Tab>
    <Tab value="deploys">Deployments</Tab>
    <Tab value="settings">Settings</Tab>
  </TabList>
  <TabPanel value="overview">…</TabPanel>
</Tabs>`,
        layout: 'stack',
        render: () => <TabsExample />,
      },
    ],
    a11y: [
      'Only the selected tab is in the tab order; ArrowLeft and ArrowRight (or Up and Down when vertical) move between tabs, and Home and End jump to the ends. That is the WAI-ARIA tabs pattern, and it means Tab moves past the tab list rather than through every tab.',
      'Each tab points at its panel with aria-controls, and each panel points back with aria-labelledby.',
      'Panels are removed from the DOM when unselected, so hidden content cannot be reached by Tab or by a screen reader.',
    ],
    keyboard: [
      { keys: 'Arrow keys', action: 'Move between tabs' },
      { keys: 'Home / End', action: 'First or last tab' },
    ],
  },
  {
    slug: 'tooltip',
    name: 'Tooltip',
    summary: 'Supplementary text on hover or focus. Never the only place information exists.',
    props: [
      { name: 'content', type: 'ReactNode', description: 'Required. Short text.' },
      {
        name: 'children',
        type: 'ReactElement',
        description: 'Required. A single trigger element that can take a ref and handlers.',
      },
      { name: 'placement', type: "'top' | 'bottom'", default: "'top'", description: 'Where the tooltip sits.' },
      { name: 'delay', type: 'number', default: '400', description: 'Hover delay in ms; focus shows it immediately.' },
    ],
    examples: [
      {
        title: 'On a button',
        code: `<Tooltip content="Runs every push to main">
  <Button variant="secondary">Auto-deploy</Button>
</Tooltip>`,
        render: () => (
          <Tooltip content="Runs on every push to main, not on pull requests.">
            <Button variant="secondary">Auto-deploy</Button>
          </Tooltip>
        ),
      },
    ],
    a11y: [
      'The tooltip is wired with aria-describedby on the trigger, so it is read after the accessible name rather than replacing it.',
      'It opens on focus as well as hover, so it is reachable by keyboard, and Escape dismisses it without moving focus.',
      'Content is short and never contains a link or a button: a control inside a tooltip cannot be reached by keyboard without the tooltip closing.',
    ],
    keyboard: [{ keys: 'Escape', action: 'Dismisses the tooltip' }],
  },
  {
    slug: 'toast',
    name: 'Toast',
    summary: 'A short confirmation or failure message, announced through one polite live region.',
    props: [
      {
        name: 'toast(options)',
        type: '({ title, description?, tone?, duration? }) => number',
        description: 'From useToast(). Returns an id for dismiss().',
      },
      {
        name: 'tone',
        type: "'neutral' | 'success' | 'danger'",
        default: "'neutral'",
        description: 'Colour and border accent.',
      },
      {
        name: 'duration',
        type: 'number',
        default: '5000',
        description: 'Auto-dismiss delay in ms. 0 keeps it until dismissed.',
      },
    ],
    examples: [
      {
        title: 'Success and failure',
        code: `const { toast } = useToast();

toast({ title: 'Deployment queued', tone: 'success' });
toast({ title: 'Connection lost', description: 'Retrying in 5 seconds.', tone: 'danger' });`,
        render: () => <ToastExample />,
      },
    ],
    a11y: [
      'The live region exists before the message does. A region created at the same moment as its content is often not announced, which is the most common toast bug.',
      'Timers pause while the toast is hovered or focused, and the remaining time is preserved rather than restarted.',
      'Every toast has a dismiss button with its own accessible name, so it can be removed without waiting.',
    ],
  },
  {
    slug: 'table',
    name: 'Table',
    summary: 'A data table whose cells take any node, with controlled sorting and an empty state.',
    props: [
      {
        name: 'columns',
        type: 'TableColumn<Row>[]',
        description: 'Required. key, header, optional render, sortable, align and width.',
      },
      { name: 'rows', type: 'Row[]', description: 'Required. The rows to render.' },
      { name: 'getRowId', type: '(row: Row) => string', description: 'Required. A stable key per row.' },
      { name: 'caption', type: 'string', description: 'Required. The table needs an accessible name.' },
      {
        name: 'sort / onSortChange',
        type: 'TableSort | null / (sort) => void',
        description: 'Controlled. The header announces the state and asks; the caller decides how to sort.',
      },
      {
        name: 'emptyState',
        type: 'ReactNode',
        default: "'No results.'",
        description: 'Rendered in one full-width cell when there are no rows.',
      },
      { name: 'dense', type: 'boolean', default: 'false', description: 'Tighter row padding.' },
      {
        name: 'columns[].priority',
        type: "'primary' | 'secondary'",
        default: "'primary'",
        description: 'Secondary columns are hidden below 720px so a phone never scrolls a table sideways.',
      },
    ],
    examples: [
      {
        title: 'Cells as nodes, sorting as a request',
        code: `<Table
  caption="Workspace members"
  columns={columns}
  rows={sortedRows}
  getRowId={(row) => row.id}
  sort={sort}
  onSortChange={setSort}
/>

// a cell can be anything: this one composes Avatar and two lines of text
{
  key: 'member',
  header: 'Member',
  sortable: true,
  render: (member) => <MemberCell member={member} />,
}`,
        layout: 'stack',
        render: () => <TableExample />,
      },
    ],
    a11y: [
      'The caption is rendered as a real <caption>, so the table has an accessible name that a screen reader announces on entry. A visually hidden caption is fine; no caption is not.',
      'Every header cell is a <th scope="col">, and a sortable one carries aria-sort of ascending, descending or none. That is what tells a screen reader the current order, not an arrow icon.',
      'A sortable header is a <button> inside the <th>, so it is reachable by Tab and activated by Enter or Space. A click handler on the th itself would be mouse-only.',
      'Sorting is controlled by the caller. The table never reorders rows behind the consumer\'s back, which keeps server-side sorting and pagination possible.',
      'Secondary columns are hidden under 720px rather than forcing a horizontal scroll. Only put data there that the row can be opened to see in full, because a hidden cell is hidden from a screen reader too.',
    ],
    keyboard: [
      { keys: 'Tab', action: 'Reaches each sortable header' },
      { keys: 'Enter / Space', action: 'Sorts by that column, flipping direction on repeat' },
    ],
  },
];

export function getComponent(slug: string): ComponentDoc | undefined {
  return components.find((component) => component.slug === slug);
}
