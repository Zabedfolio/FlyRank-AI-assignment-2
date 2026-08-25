import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import SettingsForm from './SettingsForm';

describe('SettingsForm Component', () => {
  it('renders all fields with their labels and correct defaults', () => {
    render(<SettingsForm />);

    // Check display name
    const nameLabel = screen.getByLabelText(/display name/i);
    expect(nameLabel).toBeInTheDocument();
    expect(nameLabel).toHaveAttribute('type', 'text');
    expect(nameLabel.value).toBe('');

    // Check email
    const emailLabel = screen.getByLabelText(/email address/i);
    expect(emailLabel).toBeInTheDocument();
    expect(emailLabel).toHaveAttribute('type', 'email');
    expect(emailLabel.value).toBe('');

    // Check notifications select dropdown and default value
    const prefSelect = screen.getByLabelText(/notification preference/i);
    expect(prefSelect).toBeInTheDocument();
    expect(prefSelect.value).toBe('all');
  });

  it('validates and shows inline errors on empty name and email submission', async () => {
    render(<SettingsForm />);

    const submitBtn = screen.getByRole('button', { name: /save settings/i });
    fireEvent.click(submitBtn);

    // Errors should appear dynamically
    expect(await screen.findByText(/name is required/i)).toBeInTheDocument();
    expect(await screen.findByText(/email is required/i)).toBeInTheDocument();
  });

  it('shows inline error when display name is less than 2 characters', async () => {
    render(<SettingsForm />);
    const nameInput = screen.getByLabelText(/display name/i);
    const submitBtn = screen.getByRole('button', { name: /save settings/i });

    // Type a single character and submit
    await userEvent.type(nameInput, 'a');
    fireEvent.click(submitBtn);

    expect(await screen.findByText(/name must be at least 2 characters/i)).toBeInTheDocument();
  });

  it('shows inline error when display name is more than 50 characters', async () => {
    render(<SettingsForm />);
    const nameInput = screen.getByLabelText(/display name/i);
    const submitBtn = screen.getByRole('button', { name: /save settings/i });

    // Type 51 characters
    await userEvent.type(nameInput, 'a'.repeat(51));
    fireEvent.click(submitBtn);

    expect(await screen.findByText(/name must be at most 50 characters/i)).toBeInTheDocument();
  });

  it('shows inline error when display name is whitespace only', async () => {
    render(<SettingsForm />);
    const nameInput = screen.getByLabelText(/display name/i);
    const emailInput = screen.getByLabelText(/email address/i);
    const submitBtn = screen.getByRole('button', { name: /save settings/i });

    await userEvent.type(nameInput, '     ');
    await userEvent.type(emailInput, 'test@example.com');
    fireEvent.click(submitBtn);

    expect(await screen.findByText(/name is required/i)).toBeInTheDocument();
  });

  it('shows inline error when email is in invalid format', async () => {
    render(<SettingsForm />);
    const nameInput = screen.getByLabelText(/display name/i);
    const emailInput = screen.getByLabelText(/email address/i);
    const submitBtn = screen.getByRole('button', { name: /save settings/i });

    await userEvent.type(nameInput, 'Jane Doe');
    await userEvent.type(emailInput, 'invalidemail');
    fireEvent.click(submitBtn);

    expect(await screen.findByText(/invalid email address/i)).toBeInTheDocument();
  });

  it('shows success banner on successful submit and keeps values', async () => {
    render(<SettingsForm />);
    const nameInput = screen.getByLabelText(/display name/i);
    const emailInput = screen.getByLabelText(/email address/i);
    const submitBtn = screen.getByRole('button', { name: /save settings/i });

    await userEvent.type(nameInput, 'Jane Doe');
    await userEvent.type(emailInput, 'jane@example.com');
    fireEvent.click(submitBtn);

    expect(await screen.findByText(/settings saved successfully!/i)).toBeInTheDocument();
    
    // Values should not be blanked out
    expect(nameInput.value).toBe('Jane Doe');
    expect(emailInput.value).toBe('jane@example.com');
  });

  it('simulates a server save failure without losing input data', async () => {
    render(<SettingsForm defaultSimulateFailure={true} />);
    const nameInput = screen.getByLabelText(/display name/i);
    const emailInput = screen.getByLabelText(/email address/i);
    const submitBtn = screen.getByRole('button', { name: /save settings/i });

    await userEvent.type(nameInput, 'John Doe');
    await userEvent.type(emailInput, 'john@example.com');

    // Submit while simulation checkbox is enabled
    fireEvent.click(submitBtn);

    // Wait for the failure banner to show
    expect(await screen.findByText(/failed to save settings/i)).toBeInTheDocument();

    // Verify fields are still populated (data not lost)
    expect(nameInput.value).toBe('John Doe');
    expect(emailInput.value).toBe('john@example.com');

    // Disable simulation checkbox
    const simCheckbox = screen.getByLabelText(/simulate server save failure/i);
    fireEvent.click(simCheckbox);

    // Try again
    fireEvent.click(submitBtn);

    // Success should display
    expect(await screen.findByText(/settings saved successfully!/i)).toBeInTheDocument();
  });

  it('verifies accessibility connections (aria-describedby & aria-invalid)', async () => {
    render(<SettingsForm />);
    const nameInput = screen.getByLabelText(/display name/i);
    const submitBtn = screen.getByRole('button', { name: /save settings/i });

    // Initial state: no errors
    expect(nameInput).toHaveAttribute('aria-invalid', 'false');
    expect(nameInput).not.toHaveAttribute('aria-describedby');

    // Trigger error
    fireEvent.click(submitBtn);

    // Wait for error to render
    const nameError = await screen.findByText(/name is required/i);
    expect(nameError).toBeInTheDocument();

    // Verify element accessibility wiring
    expect(nameInput).toHaveAttribute('aria-invalid', 'true');
    expect(nameInput).toHaveAttribute('aria-describedby', 'displayName-error');
    expect(nameError).toHaveAttribute('id', 'displayName-error');
  });

  it('supports full keyboard navigation focus states', async () => {
    render(<SettingsForm />);
    const nameInput = screen.getByLabelText(/display name/i);
    const emailInput = screen.getByLabelText(/email address/i);
    const prefSelect = screen.getByLabelText(/notification preference/i);
    const submitBtn = screen.getByRole('button', { name: /save settings/i });

    // Focus name input, check tab order
    nameInput.focus();
    expect(document.activeElement).toBe(nameInput);

    await userEvent.tab();
    expect(document.activeElement).toBe(emailInput);

    await userEvent.tab();
    expect(document.activeElement).toBe(prefSelect);

    await userEvent.tab();
    expect(document.activeElement).toBe(submitBtn);
  });
});
