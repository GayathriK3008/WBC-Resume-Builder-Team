import test from 'node:test';
import assert from 'node:assert/strict';
import { renderCommunicationTemplate } from '../src/controllers/communicationTemplateController.js';

test('communication templates substitute applicant and job placeholders safely', () => {
  const rendered = renderCommunicationTemplate(
    'Hello {{candidateName}} ({{ applicantName }}), role: {{jobTitle}}.',
    { applicantName: 'Alex $& Smith', jobTitle: 'Engineer $1' }
  );
  assert.equal(rendered, 'Hello Alex $& Smith (Alex $& Smith), role: Engineer $1.');
});
