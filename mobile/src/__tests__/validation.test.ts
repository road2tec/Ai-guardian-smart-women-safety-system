import { loginSchema, passwordStrength, registerSchema } from '../utils/validation';

const validRegistration = {
  fullName: 'Priya Sharma',
  email: 'priya@example.com',
  phone: '+91 98765-43210',
  password: 'Str0ng!Pass',
  confirmPassword: 'Str0ng!Pass',
  acceptTerms: true,
};

describe('registerSchema', () => {
  it('accepts a valid registration and normalises the phone number', () => {
    const result = registerSchema.safeParse(validRegistration);
    expect(result.success).toBe(true);
    expect(result.success && result.data.phone).toBe('+919876543210');
  });

  it('rejects mismatched passwords on confirmPassword', () => {
    const result = registerSchema.safeParse({ ...validRegistration, confirmPassword: 'Different1!' });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(['confirmPassword']);
  });

  it.each([
    ['short', 'Ab1!'],
    ['no uppercase', 'weakpass1!'],
    ['no number', 'NoNumber!!'],
    ['no symbol', 'NoSymbol12'],
  ])('rejects a weak password (%s)', (_, pw) => {
    const result = registerSchema.safeParse({ ...validRegistration, password: pw, confirmPassword: pw });
    expect(result.success).toBe(false);
  });

  it('rejects invalid phone numbers', () => {
    for (const phone of ['12345', 'abcdefghij', '+0123456789']) {
      expect(registerSchema.safeParse({ ...validRegistration, phone }).success).toBe(false);
    }
  });

  it('rejects names with digits or symbols', () => {
    expect(registerSchema.safeParse({ ...validRegistration, fullName: 'Pr1ya' }).success).toBe(false);
    expect(registerSchema.safeParse({ ...validRegistration, fullName: "Anne-Marie O'Neil" }).success).toBe(true);
  });

  it('requires accepting the terms', () => {
    expect(registerSchema.safeParse({ ...validRegistration, acceptTerms: false }).success).toBe(false);
  });
});

describe('loginSchema', () => {
  it('requires a valid email and a password', () => {
    expect(loginSchema.safeParse({ email: 'bad', password: '' }).success).toBe(false);
    expect(loginSchema.safeParse({ email: 'a@b.co', password: 'x' }).success).toBe(true);
  });
});

describe('passwordStrength', () => {
  it('scores from 0 to 4', () => {
    expect(passwordStrength('')).toBe(0);
    expect(passwordStrength('abcdefgh')).toBe(1);
    expect(passwordStrength('Abcdefgh')).toBe(2);
    expect(passwordStrength('Abcdefg1')).toBe(3);
    expect(passwordStrength('Abcdefg1!xyz')).toBe(4);
  });
});
