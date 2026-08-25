import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

export const settingsSchema = z.object({
  displayName: z
    .string()
    .min(1, 'Name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must be at most 50 characters')
    .refine((val) => val.trim().length > 0, {
      message: 'Name is required',
    }),
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Invalid email address'),
  notificationPreference: z.enum(['all', 'mentions', 'none']),
});

export type SettingsFormData = z.infer<typeof settingsSchema>;

interface SettingsFormProps {
  onSave?: (data: SettingsFormData) => Promise<void>;
  defaultSimulateFailure?: boolean;
}

export default function SettingsForm({ onSave, defaultSimulateFailure = false }: SettingsFormProps) {
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [simulateFailure, setSimulateFailure] = useState(defaultSimulateFailure);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SettingsFormData>({
    resolver: zodResolver(settingsSchema),
    mode: 'onBlur',
    defaultValues: {
      displayName: '',
      email: '',
      notificationPreference: 'all',
    },
  });

  const onSubmit = async (data: SettingsFormData) => {
    setSaveStatus('saving');
    try {
      if (onSave) {
        await onSave(data);
        setSaveStatus('success');
      } else {
        // Default simulated mock service
        await new Promise((resolve) => setTimeout(resolve, 600));
        if (simulateFailure) {
          throw new Error('Simulated save failure');
        }
        setSaveStatus('success');
      }
    } catch (err) {
      setSaveStatus('error');
    }
  };

  return (
    <div className="settings-container">
      {/* Component Styles scoped via a style tag for focus/pseudo-classes */}
      <style>{`
        .settings-container {
          width: 100%;
          max-width: 500px;
          margin: 40px auto;
          padding: 32px;
          background: var(--bg);
          border: 1px solid var(--border);
          border-radius: 12px;
          box-shadow: var(--shadow);
          text-align: left;
          font-family: var(--sans);
          color: var(--text);
          box-sizing: border-box;
          transition: all 0.3s ease;
        }
        .form-title {
          font-size: 28px;
          margin-bottom: 24px;
          font-weight: 600;
          color: var(--text-h);
        }
        .form-group {
          margin-bottom: 20px;
          display: flex;
          flex-direction: column;
        }
        .form-label {
          font-size: 14px;
          font-weight: 500;
          margin-bottom: 8px;
          color: var(--text-h);
        }
        .form-input, .form-select {
          padding: 10px 14px;
          font-size: 16px;
          background: var(--bg);
          border: 1px solid var(--border);
          border-radius: 6px;
          color: var(--text-h);
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .form-input:focus-visible, .form-select:focus-visible {
          border-color: var(--accent);
          box-shadow: 0 0 0 3px var(--accent-bg);
        }
        .form-input.input-error {
          border-color: #ef4444;
        }
        .form-input.input-error:focus-visible {
          border-color: #ef4444;
          box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.15);
        }
        .error-message {
          font-size: 13px;
          color: #ef4444;
          margin-top: 6px;
          font-weight: 500;
        }
        .status-banner {
          padding: 12px 16px;
          border-radius: 6px;
          margin-bottom: 20px;
          font-size: 14px;
          font-weight: 500;
        }
        .status-success {
          background-color: rgba(34, 197, 94, 0.15);
          color: #22c55e;
          border: 1px solid rgba(34, 197, 94, 0.3);
        }
        .status-error {
          background-color: rgba(239, 68, 68, 0.15);
          color: #ef4444;
          border: 1px solid rgba(239, 68, 68, 0.3);
        }
        .submit-btn {
          width: 100%;
          padding: 12px;
          font-size: 16px;
          font-weight: 600;
          background: var(--accent);
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          transition: opacity 0.2s, transform 0.1s;
        }
        .submit-btn:hover {
          opacity: 0.9;
        }
        .submit-btn:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 2px;
        }
        .submit-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .simulation-toggle {
          margin-top: 24px;
          padding-top: 16px;
          border-top: 1px solid var(--border);
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
        }
        .simulation-checkbox {
          cursor: pointer;
          width: 16px;
          height: 16px;
          accent-color: var(--accent);
        }
      `}</style>

      <h2 className="form-title">Account Settings</h2>

      {saveStatus === 'success' && (
        <div className="status-banner status-success" role="status">
          Settings saved successfully!
        </div>
      )}

      {saveStatus === 'error' && (
        <div className="status-banner status-error" role="alert">
          Failed to save settings. Please try again.
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        {/* Display Name Field */}
        <div className="form-group">
          <label className="form-label" htmlFor="displayName">
            Display Name
          </label>
          <input
            id="displayName"
            type="text"
            className={`form-input ${errors.displayName ? 'input-error' : ''}`}
            aria-invalid={errors.displayName ? 'true' : 'false'}
            aria-describedby={errors.displayName ? 'displayName-error' : undefined}
            {...register('displayName')}
          />
          {errors.displayName && (
            <div className="error-message" id="displayName-error">
              {errors.displayName.message}
            </div>
          )}
        </div>

        {/* Email Field */}
        <div className="form-group">
          <label className="form-label" htmlFor="email">
            Email Address
          </label>
          <input
            id="email"
            type="email"
            className={`form-input ${errors.email ? 'input-error' : ''}`}
            aria-invalid={errors.email ? 'true' : 'false'}
            aria-describedby={errors.email ? 'email-error' : undefined}
            {...register('email')}
          />
          {errors.email && (
            <div className="error-message" id="email-error">
              {errors.email.message}
            </div>
          )}
        </div>

        {/* Notification Preference Field */}
        <div className="form-group">
          <label className="form-label" htmlFor="notificationPreference">
            Notification Preference
          </label>
          <select
            id="notificationPreference"
            className="form-select"
            {...register('notificationPreference')}
          >
            <option value="all">All Notifications</option>
            <option value="mentions">Mentions Only</option>
            <option value="none">None</option>
          </select>
        </div>

        <button
          type="submit"
          className="submit-btn"
          disabled={saveStatus === 'saving'}
        >
          {saveStatus === 'saving' ? 'Saving...' : 'Save Settings'}
        </button>

        {/* Simulation Control (Helper toggle to satisfy the Save Failure retry requirement in runtime) */}
        <div className="simulation-toggle">
          <input
            type="checkbox"
            id="simulateFailureCheck"
            className="simulation-checkbox"
            checked={simulateFailure}
            onChange={(e) => setSimulateFailure(e.target.checked)}
          />
          <label htmlFor="simulateFailureCheck" style={{ cursor: 'pointer' }}>
            Simulate Server Save Failure
          </label>
        </div>
      </form>
    </div>
  );
}
