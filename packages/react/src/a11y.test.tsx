import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import axe from 'axe-core';
import type { ReactElement } from 'react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  Checkbox,
  Select,
  Skeleton,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Textarea,
  TextField,
  Tooltip,
} from './index';

/**
 * axe-core in jsdom cannot evaluate colour contrast (there is no layout), so
 * contrast is measured from the token values on the documentation site instead.
 * Everything structural is checked here: roles, names, labels, ARIA wiring.
 */
async function expectNoViolations(element: ReactElement) {
  const { container } = render(element);
  const results = await axe.run(container, {
    rules: {
      'color-contrast': { enabled: false },
    },
  });
  const messages = results.violations.map((violation) => `${violation.id}: ${violation.help}`);
  expect(messages).toEqual([]);
}

describe('accessibility rules', () => {
  it('Button', async () => {
    await expectNoViolations(<Button>Publish</Button>);
  });

  it('TextField with hint and error', async () => {
    await expectNoViolations(
      <>
        <TextField label="Workspace" hint="Lowercase only" />
        <TextField label="Email" error="Enter a valid email address" />
      </>,
    );
  });

  it('Textarea with counter', async () => {
    await expectNoViolations(<Textarea label="Notes" maxLength={120} showCount defaultValue="Hello" />);
  });

  it('Select', async () => {
    await expectNoViolations(
      <Select label="Region" options={[{ value: 'fra1', label: 'Frankfurt' }]} placeholder="Choose" />,
    );
  });

  it('Checkbox', async () => {
    await expectNoViolations(<Checkbox label="Require approval" hint="Except main" />);
  });

  it('Switch', async () => {
    await expectNoViolations(<Switch checked onCheckedChange={() => {}} label="Notifications" />);
  });

  it('Badge', async () => {
    await expectNoViolations(
      <>
        <Badge tone="success" dot>
          Live
        </Badge>
        <Badge tone="danger">Failed</Badge>
      </>,
    );
  });

  it('Card', async () => {
    await expectNoViolations(
      <Card>
        <CardHeader>
          <CardTitle>Edge caching</CardTitle>
        </CardHeader>
        <CardBody>Static assets from 300 locations.</CardBody>
      </Card>,
    );
  });

  it('Avatar and Skeleton', async () => {
    await expectNoViolations(
      <>
        <Avatar name="Nadia Rahman" />
        <Skeleton width="40%" />
      </>,
    );
  });

  it('Tabs', async () => {
    await expectNoViolations(
      <Tabs value="one" onValueChange={() => {}}>
        <TabList label="Sections">
          <Tab value="one">One</Tab>
          <Tab value="two">Two</Tab>
        </TabList>
        <TabPanel value="one">First panel</TabPanel>
        <TabPanel value="two">Second panel</TabPanel>
      </Tabs>,
    );
  });

  it('Tooltip trigger', async () => {
    await expectNoViolations(
      <Tooltip content="Runs on every push">
        <Button variant="secondary">Auto-deploy</Button>
      </Tooltip>,
    );
  });
});
