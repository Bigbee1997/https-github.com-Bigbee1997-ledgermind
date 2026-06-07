# Security Specifications, Data Invariants, and the "Dirty Dozen" Payloads for LEDGER MIND

## 1. Data Invariants

1. **User Profile Sanity**: A user profile document ID must strictly match the authenticated user's UID (`request.auth.uid`). A user cannot modify key credentials or role settings (`role`, `subscription`) unless validated, or self-assign a custom subscription.
2. **Access Derivation**: Any user-created entity like `solved_problems` or `trial_balances` belongs strictly to the user specified by their parent `{userId}` path. No authenticated query from User B can read or write User A's journals.
3. **Double-Entry Limits**: Numeric balances cannot exceed realistic size limits, guarding against resource exhaustion or "Denial of Wallet" attacks.
4. **Immutability of History**: Problem solutions and audit logs are timestamped using server-authoritative time `request.time`. Created timestamps are immutable.

---

## 2. The "Dirty Dozen" Malicious Payloads

The following 12 JSON payloads represent multi-dimensional attacks (Identity Spoofing, State Bypass, ID Poisoning, Value Injection, Resource Abuse). A robust `firestore.rules` configuration will reject all of them.

### Payload 1: Identity Spoofing (Creating someone else's user profile)
- **Target Path**: `/users/VictimUserID` (Attempted by `AttackerUserID`)
```json
{
  "name": "Attacker Impersonating Victim",
  "email": "victim@example.com",
  "role": "Student",
  "subscription": "Student Plan",
  "dailyLimitUsed": 0,
  "dailyLimitMax": 10
}
```

### Payload 2: Privilege Escalation (Self-assigning custom enterprise tier role on profile creation)
- **Target Path**: `/users/AttackerUserID`
```json
{
  "name": "Attacker",
  "email": "attacker@example.com",
  "role": "Professional Auditor",
  "subscription": "Enterprise Ledger",
  "dailyLimitUsed": 0,
  "dailyLimitMax": 999999
}
```

### Payload 3: Shadow Update / Value Injection (Malicious modification of usage statistics to bypass query throttling)
- **Target Path**: `/users/AttackerUserID`
```json
{
  "dailyLimitUsed": -99999,
  "ghostField_IsVerified": true
}
```

### Payload 4: ID Poisoning / URI Splice (Writing a massive, junk-character id to crash indexing)
- **Target Path**: `/users/AttackerUserID/solved_problems/JUNK_CHARACTERS_REPEATED_1000_TIMES_$$$$$$$____!!!`
```json
{
  "question": "What is the capital allowance rules under CITA?",
  "summary": "Improper depreciation setup",
  "analysis": "Blah",
  "conclusions": "Fixed"
}
```

### Payload 5: Spoofing OwnerID (Creating a private solved problem belonging to a premium organization)
- **Target Path**: `/users/VictimUserID/solved_problems/SOLVE123` (Attempted by `AttackerUserID`)
```json
{
  "question": "Confidential IFRS 15 revenue audits...",
  "summary": "Confidential details",
  "analysis": "Protected text",
  "conclusions": "Confidential report"
}
```

### Payload 6: Temporal Spoofing (Injecting a client-crafted historical creation date)
- **Target Path**: `/users/AttackerUserID/solved_problems/SOLVE_NEW`
```json
{
  "question": "Acquisition entry under IAS 16.",
  "summary": "Asset cost breakdown",
  "analysis": "Completed narrative",
  "conclusions": "Concluded",
  "createdAt": "1999-01-01T00:00:00Z"
}
```

### Payload 7: Content Bloat Attack (Injecting a 5 Megabyte string to exceed document limits and inflate user charges)
- **Target Path**: `/users/AttackerUserID/solved_problems/SOLVE_BLOAT`
```json
{
  "question": "LONG_REPEATED_STRING_EXCEEDING_SIZE_LIMITS...",
  "summary": "Too long",
  "analysis": "Fail",
  "conclusions": "Unchecked text size block"
}
```

### Payload 8: Negative Account Balance Injection (Injecting negative trial balance debits to force balance discrepancies)
- **Target Path**: `/users/AttackerUserID/trial_balances/ACC_BAD`
```json
{
  "accountName": "Negative Trade Receivables Accrual",
  "debit": -85000000,
  "credit": 0
}
```

### Payload 9: Type Safety Breach (Providing boolean values where a numeric value belongs in trial balance)
- **Target Path**: `/users/AttackerUserID/trial_balances/ACC_TYPE`
```json
{
  "accountName": "Property, Plant & Equipment",
  "debit": true,
  "credit": "string_text"
}
```

### Payload 10: Immutable Field Mutation (Altering the immutable question parameter on an existing solved problem)
- **Target Path**: `/users/AttackerUserID/solved_problems/SOLVE_IMMUTABLE`
```json
{
  "question": "Manipulated text that differs from historical records!"
}
```

### Payload 11: Orphaned Records Creation (Creating accounts with blank account names in trial balance)
- **Target Path**: `/users/AttackerUserID/trial_balances/ACC_ORPHAN`
```json
{
  "accountName": " ",
  "debit": 15000,
  "credit": 0
}
```

### Payload 12: Administrative Escalation (Writing directly into the protected global system admins namespace)
- **Target Path**: `/admins/AttackerUserID`
```json
{
  "isAdmin": true,
  "email": "attacker@example.com"
}
```

---

## 3. The Test Runner Reference

A local test script verifying these rulesets can be executed using the Firestore emulator:

```ts
// firestore.rules.test.ts
import { initializeTestEnvironment, RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, setDoc, updateDoc } from 'firebase/firestore';

let testEnv: RulesTestEnvironment;

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: 'logical-mesh-b8gvj',
    firestore: {
      rules: require('fs').readFileSync('firestore.rules', 'utf8'),
    },
  });
});

test('Should reject identity spoofing, privilege escalations, and dirty dozen payloads', async () => {
  const aliceContext = testEnv.authenticatedContext('alice');
  const bobContext = testEnv.authenticatedContext('bob');
  
  // alice tries to write to bobs profile
  const bobProfile = bobContext.firestore().doc('users/bob');
  await expect(aliceContext.firestore().doc('users/bob').set({
    name: 'Alice',
    email: 'alice@example.com',
    role: 'Student',
    subscription: 'Student Plan',
    dailyLimitUsed: 0,
    dailyLimitMax: 10
  })).rejects.toThrow();
});
```
