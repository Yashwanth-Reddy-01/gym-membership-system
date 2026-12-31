// Automated end-to-end API verification script for LG5 - Brief 15: Gym Membership
// Run while the Express server is running: npm run verify
require("dotenv").config();

const BASE_URL = process.env.API_URL || `http://localhost:${process.env.PORT || 5000}`;

let passed = 0;
let failed = 0;

function check(label, condition, detail = "") {
  if (condition) {
    passed++;
    console.log(`  [PASS] ${label}`);
  } else {
    failed++;
    console.error(`  [FAIL] ${label} ${detail ? `(${detail})` : ""}`);
  }
}

async function req(method, path, body = null, token = null) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = text;
  }
  return { status: res.status, data: json };
}

async function main() {
  console.log(`\nRunning LG5 API verification against ${BASE_URL}\n`);
  const stamp = Date.now();
  const t1Email = `verify.t1.${stamp}@gym.com`;
  const t2Email = `verify.t2.${stamp}@gym.com`;

  // Role 1: Health check
  const health = await req("GET", "/");
  check("Role 1: GET / returns 200", health.status === 200);
  check(
    "Role 1: Health message matches spec",
    health.data?.message === "Gym Membership API is running"
  );

  // Role 2: Registration & password hashing
  const badReg = await req("POST", "/api/auth/register", { email: "onlyemail@gym.com" });
  check("Role 2: Missing fields -> 400", badReg.status === 400);

  const shortPw = await req("POST", "/api/auth/register", {
    name: "Short PW",
    email: `short.${stamp}@gym.com`,
    password: "123",
  });
  check("Role 2: Short password -> 400", shortPw.status === 400);

  const reg1 = await req("POST", "/api/auth/register", {
    name: "Verify Trainer 1",
    email: t1Email,
    password: "Password@123",
    role: "admin", // Should be ignored!
  });
  check("Role 2: Register trainer 1 -> 201", reg1.status === 201);
  check("Role 2: Password omitted from response", reg1.data?.user?.password === undefined);
  check("Role 2: Public registration forces trainer role", reg1.data?.user?.role === "trainer");

  const dupReg = await req("POST", "/api/auth/register", {
    name: "Duplicate",
    email: t1Email.toUpperCase(),
    password: "Password@123",
  });
  check("Role 2: Duplicate email (case-insensitive) -> 409", dupReg.status === 409);

  const reg2 = await req("POST", "/api/auth/register", {
    name: "Verify Trainer 2",
    email: t2Email,
    password: "Password@123",
  });
  check("Role 2: Register trainer 2 -> 201", reg2.status === 201);

  // Role 3: Login & JWT
  const wrongLogin = await req("POST", "/api/auth/login", {
    email: t1Email,
    password: "WrongPassword",
  });
  check("Role 3: Invalid password -> 401", wrongLogin.status === 401);

  const login1 = await req("POST", "/api/auth/login", {
    email: t1Email,
    password: "Password@123",
  });
  check("Role 3: Trainer 1 login -> 200 with JWT", login1.status === 200 && Boolean(login1.data?.token));
  const t1Token = login1.data?.token;

  const login2 = await req("POST", "/api/auth/login", {
    email: t2Email,
    password: "Password@123",
  });
  const t2Token = login2.data?.token;

  const adminLogin = await req("POST", "/api/auth/login", {
    email: process.env.ADMIN_EMAIL || "admin@gym.com",
    password: process.env.ADMIN_PASSWORD || "Admin@1234",
  });
  check("Role 3: Admin login -> 200 with JWT", adminLogin.status === 200 && Boolean(adminLogin.data?.token));
  const adminToken = adminLogin.data?.token;

  // Role 4: Auth middleware & authorization
  const noAuth = await req("GET", "/api/members");
  check("Role 4: Missing token -> 401", noAuth.status === 401);

  const badAuth = await req("GET", "/api/members", null, "invalid.token.value");
  check("Role 4: Invalid token -> 401", badAuth.status === 401);

  const trainerCreatePlan = await req(
    "POST",
    "/api/plans",
    { name: `Blocked Plan ${stamp}`, durationDays: 30, price: 1000 },
    t1Token
  );
  check("Role 4: Trainer cannot create plan -> 403", trainerCreatePlan.status === 403);

  // Role 5: Plan CRUD
  const createPlan = await req(
    "POST",
    "/api/plans",
    { name: `Verify Plan ${stamp}`, durationDays: 30, price: 1500, features: ["Floor access"] },
    adminToken
  );
  check("Role 5: Admin creates plan -> 201", createPlan.status === 201);
  const planId = createPlan.data?.plan?._id;

  // Role 5: Member CRUD & Access Rule
  const member1 = await req(
    "POST",
    "/api/members",
    {
      name: "Verify Active Member",
      email: `member.active.${stamp}@example.com`,
      phone: "9998887771",
      assignedTrainer: reg1.data?.user?.id,
      planId,
    },
    adminToken
  );
  check("Role 5: Create member with active plan -> 201", member1.status === 201);
  const m1Id = member1.data?.member?._id;

  const t2Forbidden = await req("GET", `/api/members/${m1Id}`, null, t2Token);
  check("Role 4 ACCESS RULE: Trainer 2 blocked from Trainer 1's member -> 403", t2Forbidden.status === 403);

  const t1Allowed = await req("GET", `/api/members/${m1Id}`, null, t1Token);
  check("Role 4 ACCESS RULE: Trainer 1 accesses own member -> 200", t1Allowed.status === 200);

  // Role 5: Limit Rule
  const secondPlan = await req(
    "POST",
    `/api/members/${m1Id}/plan`,
    { planId },
    adminToken
  );
  check("Role 5 LIMIT RULE: Second active plan rejected -> 409", secondPlan.status === 409);

  // Role 6: Valid Check-in & Data Rule
  const validCheckIn = await req("POST", `/api/members/${m1Id}/checkin`, { note: "Verify ok" }, t1Token);
  check("Role 6: Valid active plan check-in -> 200", validCheckIn.status === 200);

  // Create member with already-expired plan
  const pastStart = new Date(Date.now() - 40 * 86400000).toISOString();
  const pastEnd = new Date(Date.now() - 10 * 86400000).toISOString();
  const expiredMember = await req(
    "POST",
    "/api/members",
    {
      name: "Verify Expired Member",
      email: `member.expired.${stamp}@example.com`,
      phone: "9998887772",
      assignedTrainer: reg1.data?.user?.id,
      planId,
      startDate: pastStart,
      customEndDate: pastEnd,
    },
    adminToken
  );
  const mExpId = expiredMember.data?.member?._id;

  const expiredCheckIn = await req("POST", `/api/members/${mExpId}/checkin`, {}, t1Token);
  check("Role 6 DATA RULE: Expired plan check-in rejected -> 403", expiredCheckIn.status === 403);

  // Validation & Error Handling
  const invalidId = await req("GET", "/api/members/not-an-object-id", null, adminToken);
  check("Role 6: Invalid ObjectId -> 400", invalidId.status === 400);

  const notFound = await req("GET", "/api/does-not-exist");
  check("Role 6: Unknown route -> 404 JSON", notFound.status === 404);

  // Module 7: CSV stream export
  const csvRes = await req("GET", "/api/members/export", null, t1Token);
  check("Module 7: Stream CSV export -> 200", csvRes.status === 200 && String(csvRes.data).startsWith("Name,Email,Phone"));

  console.log(`\nSummary: ${passed} passed, ${failed} failed\n`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error("Verification crashed:", err.message);
  process.exit(1);
});
