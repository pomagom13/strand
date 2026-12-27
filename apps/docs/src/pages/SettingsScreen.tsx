import { useMemo, useRef, useState } from 'react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Dialog,
  Select,
  Switch,
  Table,
  TextField,
  Textarea,
  useToast,
} from '@strand/react';
import type { TableColumn, TableSort } from '@strand/react';
import './settings.css';

interface Member {
  id: string;
  name: string;
  email: string;
  role: 'Owner' | 'Admin' | 'Editor' | 'Viewer';
  status: 'Active' | 'Invited';
  lastActive: string;
  lastActiveOrder: number;
}

const INITIAL_MEMBERS: Member[] = [
  { id: 'm1', name: 'Nadia Rahman', email: 'nadia@northwind.example', role: 'Owner', status: 'Active', lastActive: '2 minutes ago', lastActiveOrder: 1 },
  { id: 'm2', name: 'Ibrahim Saleh', email: 'ibrahim@northwind.example', role: 'Admin', status: 'Active', lastActive: '1 hour ago', lastActiveOrder: 2 },
  { id: 'm3', name: 'Priya Menon', email: 'priya@northwind.example', role: 'Editor', status: 'Active', lastActive: 'Yesterday', lastActiveOrder: 3 },
  { id: 'm4', name: 'Tomas Weber', email: 'tomas@northwind.example', role: 'Editor', status: 'Invited', lastActive: 'Invite sent 3 days ago', lastActiveOrder: 4 },
  { id: 'm5', name: 'Aisha Karim', email: 'aisha@northwind.example', role: 'Viewer', status: 'Active', lastActive: 'Last week', lastActiveOrder: 5 },
  { id: 'm6', name: 'Daniel Okafor', email: 'daniel@northwind.example', role: 'Viewer', status: 'Active', lastActive: '2 weeks ago', lastActiveOrder: 6 },
];

const ROLES = ['Owner', 'Admin', 'Editor', 'Viewer'] as const;

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function SettingsScreen() {
  const { toast } = useToast();

  // members and table controls
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [sort, setSort] = useState<TableSort>({ key: 'member', direction: 'ascending' });
  const [pendingRemoval, setPendingRemoval] = useState<Member | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  // workspace form
  const [name, setName] = useState('Northwind Learning');
  const [slug, setSlug] = useState('northwind-learning');
  const [description, setDescription] = useState(
    'Component work for the Northwind learning platform. Nine apps, one design system.',
  );
  const [defaultRole, setDefaultRole] = useState('Editor');
  const [requireApproval, setRequireApproval] = useState(true);
  const [touched, setTouched] = useState({ name: false, slug: false });
  const nameRef = useRef<HTMLInputElement>(null);
  const slugRef = useRef<HTMLInputElement>(null);

  const nameError = name.trim().length === 0 ? 'A workspace needs a name.' : undefined;
  const slugError = !slug.trim()
    ? 'A workspace needs a URL.'
    : SLUG_PATTERN.test(slug)
      ? undefined
      : 'Use lowercase letters, numbers and hyphens only.';

  const visibleMembers = useMemo(() => {
    const search = query.trim().toLowerCase();
    const filtered = members.filter((member) => {
      const matchesSearch =
        search.length === 0 ||
        member.name.toLowerCase().includes(search) ||
        member.email.toLowerCase().includes(search);
      const matchesRole = roleFilter === '' || member.role === roleFilter;
      return matchesSearch && matchesRole;
    });
    const direction = sort.direction === 'ascending' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      switch (sort.key) {
        case 'role':
          return a.role.localeCompare(b.role) * direction;
        case 'lastActive':
          return (a.lastActiveOrder - b.lastActiveOrder) * direction;
        default:
          return a.name.localeCompare(b.name) * direction;
      }
    });
  }, [members, query, roleFilter, sort]);

  const columns: Array<TableColumn<Member>> = [
    {
      key: 'member',
      header: 'Member',
      sortable: true,
      render: (member) => (
        <span className="settings-member">
          <Avatar name={member.name} size="sm" />
          <span className="settings-member__text">
            <span className="settings-member__name">{member.name}</span>
            <span className="settings-member__email">{member.email}</span>
            <span className="settings-member__role">
              <Badge tone={member.role === 'Owner' ? 'accent' : 'neutral'}>{member.role}</Badge>
            </span>
          </span>
        </span>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      sortable: true,
      width: '140px',
      priority: 'secondary',
      render: (member) => (
        <Badge tone={member.role === 'Owner' ? 'accent' : 'neutral'}>{member.role}</Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      width: '120px',
      priority: 'secondary',
      render: (member) => (
        <Badge tone={member.status === 'Active' ? 'success' : 'warning'} dot>
          {member.status}
        </Badge>
      ),
    },
    {
      key: 'lastActive',
      header: 'Last active',
      sortable: true,
      width: '190px',
      priority: 'secondary',
      render: (member) => <span className="settings-muted">{member.lastActive}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'end',
      width: '110px',
      render: (member) => (
        <Button
          size="sm"
          variant="ghost"
          aria-label={`Remove ${member.name}`}
          onClick={() => setPendingRemoval(member)}
        >
          Remove
        </Button>
      ),
    },
  ];

  const filtersActive = query.trim().length > 0 || roleFilter !== '';

  const saveWorkspace = () => {
    setTouched({ name: true, slug: true });
    if (nameError || slugError) {
      toast({ title: 'Nothing saved yet', description: 'Two fields need attention.', tone: 'danger' });
      if (nameError) nameRef.current?.focus();
      else slugRef.current?.focus();
      return;
    }
    toast({
      title: 'Workspace saved',
      description: `${name} · strand.app/${slug}`,
      tone: 'success',
    });
  };

  return (
    <div className="settings">
      <p className="eyebrow">Patterns</p>
      <h1 className="page-title">Workspace settings</h1>
      <p className="page-lede">
        A real screen, assembled only from the components in this system: the table, the form, the confirmation
        dialog and the toasts are the same pieces documented on the component pages.
      </p>

      <h2 className="section" id="members">
        Members
      </h2>
      <p>
        {visibleMembers.length} of {members.length} members shown. Sort a column by its header, or filter by name,
        email and role.
      </p>

      <div className="settings-toolbar">
        <TextField
          label="Search members"
          labelHidden
          size="sm"
          placeholder="Search by name or email"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          leadingIcon={
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
              <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path d="m10.5 10.5 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          }
        />
        <Select
          label="Filter by role"
          labelHidden
          value={roleFilter}
          onChange={(event) => setRoleFilter(event.target.value)}
          options={[
            { value: '', label: 'All roles' },
            ...ROLES.map((role) => ({ value: role, label: role })),
          ]}
        />
        {filtersActive ? (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setQuery('');
              setRoleFilter('');
            }}
          >
            Clear filters
          </Button>
        ) : null}
        <div className="settings-toolbar__spacer" />
        <Button size="sm" onClick={() => setInviteOpen(true)}>
          Invite member
        </Button>
      </div>

      <Table
        columns={columns}
        rows={visibleMembers}
        getRowId={(member) => member.id}
        caption="Workspace members, sortable by member, role and last active"
        sort={sort}
        onSortChange={setSort}
        emptyState={
          <span>
            No members match that search.{' '}
            <button
              type="button"
              className="settings-link"
              onClick={() => {
                setQuery('');
                setRoleFilter('');
              }}
            >
              Clear the filters
            </button>
          </span>
        }
      />

      <h2 className="section" id="workspace">
        Workspace details
      </h2>
      <form
        className="settings-form"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          saveWorkspace();
        }}
      >
        <TextField
          ref={nameRef}
          label="Workspace name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          onBlur={() => setTouched((current) => ({ ...current, name: true }))}
          error={touched.name ? nameError : undefined}
          hint={touched.name && nameError ? undefined : 'Shown to everyone you invite.'}
        />
        <TextField
          ref={slugRef}
          label="Workspace URL"
          value={slug}
          onChange={(event) => setSlug(event.target.value)}
          onBlur={() => setTouched((current) => ({ ...current, slug: true }))}
          error={touched.slug ? slugError : undefined}
          hint={
            touched.slug && slugError
              ? undefined
              : `strand.app/${slug || 'your-workspace'} · lowercase letters, numbers and hyphens`
          }
        />
        <Textarea
          label="Description"
          rows={3}
          maxLength={180}
          showCount
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
        <div className="settings-form__row">
          <Select
            label="Default role for new members"
            value={defaultRole}
            onChange={(event) => setDefaultRole(event.target.value)}
            options={ROLES.filter((role) => role !== 'Owner').map((role) => ({ value: role, label: role }))}
            hint="Applies until you change it for a person."
          />
          <div className="settings-switch">
            <Switch
              checked={requireApproval}
              onCheckedChange={setRequireApproval}
              label="Require approval before publishing"
            />
            <span className="settings-muted">Members can edit drafts but cannot publish without an admin.</span>
          </div>
        </div>
        <div className="settings-form__actions">
          <Button type="submit">Save changes</Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setName('Northwind Learning');
              setSlug('northwind-learning');
              setDefaultRole('Editor');
              setRequireApproval(true);
              setTouched({ name: false, slug: false });
            }}
          >
            Reset
          </Button>
        </div>
      </form>

      <h2 className="section" id="danger">
        Danger zone
      </h2>
      <Card padding="md">
        <div className="settings-danger">
          <div>
            <p className="settings-danger__title">Delete this workspace</p>
            <p className="settings-danger__body">
              Every component, token set and member is removed. Deletion is scheduled for 24 hours and can be cancelled
              from email.
            </p>
          </div>
          <Button variant="danger" onClick={() => setDeleteOpen(true)}>
            Delete workspace
          </Button>
        </div>
      </Card>

      <Dialog
        open={pendingRemoval !== null}
        onClose={() => setPendingRemoval(null)}
        title={pendingRemoval ? `Remove ${pendingRemoval.name}?` : 'Remove member'}
        description="They lose access immediately. Their components stay in the workspace."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPendingRemoval(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                const member = pendingRemoval;
                setPendingRemoval(null);
                if (!member) return;
                setMembers((current) => current.filter((item) => item.id !== member.id));
                toast({
                  title: `${member.name} removed`,
                  description: 'Their access ended immediately.',
                  tone: 'neutral',
                });
              }}
            >
              Remove member
            </Button>
          </>
        }
      />

      <Dialog
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite a member"
        description="They get an email with a link to join this workspace."
        footer={
          <>
            <Button variant="secondary" onClick={() => setInviteOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setInviteOpen(false);
                toast({
                  title: 'Invite sent',
                  description: 'It expires in 7 days.',
                  tone: 'success',
                });
              }}
            >
              Send invite
            </Button>
          </>
        }
      >
        <div className="settings-dialog-body">
          <TextField label="Email address" placeholder="name@company.com" />
          <Select
            label="Role"
            value={defaultRole}
            onChange={(event) => setDefaultRole(event.target.value)}
            options={ROLES.filter((role) => role !== 'Owner').map((role) => ({ value: role, label: role }))}
          />
        </div>
      </Dialog>

      <Dialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete this workspace?"
        description="All nine apps lose their components. This is scheduled, not immediate: you have 24 hours to cancel from email."
        closeOnBackdropClick={false}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteOpen(false)}>
              Keep the workspace
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setDeleteOpen(false);
                toast({
                  title: 'Deletion scheduled',
                  description: '24 hours. A confirmation email is on its way.',
                  tone: 'danger',
                });
              }}
            >
              Delete workspace
            </Button>
          </>
        }
      />
    </div>
  );
}
