import { textField } from './field-helpers';
import type { PocketBaseField } from './field-helpers';

const defaultTemplate = { subject: 'BarBrain notification', body: 'This is an automated message from BarBrain.' };

export type PocketBaseAuthCollectionPayload = {
  name: string;
  type: 'auth';
  system: boolean;
  listRule: string | null;
  viewRule: string | null;
  createRule: string | null;
  updateRule: string | null;
  deleteRule: string | null;
  authRule: string | null;
  manageRule: string | null;
  authAlert: {
    enabled: boolean;
    emailTemplate: { subject: string; body: string };
  };
  oauth2: {
    enabled: boolean;
    mappedFields: Record<string, string>;
    providers: [];
  };
  passwordAuth: {
    enabled: boolean;
    identityFields: string[];
  };
  mfa: {
    enabled: boolean;
    duration: number;
    rule: string;
  };
  otp: {
    enabled: boolean;
    duration: number;
    length: number;
    emailTemplate: { subject: string; body: string };
  };
  authToken: {
    duration: number;
    secret?: string;
  };
  passwordResetToken: {
    duration: number;
    secret?: string;
  };
  emailChangeToken: {
    duration: number;
    secret?: string;
  };
  verificationToken: {
    duration: number;
    secret?: string;
  };
  fileToken: {
    duration: number;
    secret?: string;
  };
  verificationTemplate: { subject: string; body: string };
  resetPasswordTemplate: { subject: string; body: string };
  confirmEmailChangeTemplate: { subject: string; body: string };
  fields: PocketBaseField[];
  indexes: string[];
};

export class UsersAuthCollectionDefinition {
  readonly name = 'users';

  toPayload(): PocketBaseAuthCollectionPayload {
    return {
      name: this.name,
      type: 'auth',
      system: false,
      listRule: '@request.auth.role = "owner" || @request.auth.role = "admin"',
      viewRule: 'id = @request.auth.id || @request.auth.role = "owner" || @request.auth.role = "admin"',
      createRule: '',
      updateRule: 'id = @request.auth.id || @request.auth.role = "owner" || @request.auth.role = "admin"',
      deleteRule: '@request.auth.role = "owner"',
      authRule: '',
      manageRule: '@request.auth.role = "owner" || @request.auth.role = "admin"',
      authAlert: {
        enabled: false,
        emailTemplate: defaultTemplate
      },
      oauth2: {
        enabled: false,
        mappedFields: {},
        providers: []
      },
      passwordAuth: {
        enabled: true,
        identityFields: ['email']
      },
      mfa: {
        enabled: false,
        duration: 0,
        rule: ''
      },
      otp: {
        enabled: false,
        duration: 0,
        length: 0,
        emailTemplate: defaultTemplate
      },
      authToken: {
        duration: 604800
      },
      passwordResetToken: {
        duration: 3600
      },
      emailChangeToken: {
        duration: 3600
      },
      verificationToken: {
        duration: 86400
      },
      fileToken: {
        duration: 3600
      },
      verificationTemplate: defaultTemplate,
      resetPasswordTemplate: defaultTemplate,
      confirmEmailChangeTemplate: defaultTemplate,
      fields: [
        textField('name', true),
        textField('role', true),
        textField('plan'),
        textField('billingStatus')
      ],
      indexes: []
    };
  }
}