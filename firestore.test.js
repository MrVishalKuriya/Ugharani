const {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} = require("@firebase/rules-unit-testing");
const { test, before, after, beforeEach } = require("node:test");
const fs = require("node:fs");

let testEnv;
const PROJECT_ID = process.env.GCP_PROJECT || "demo-no-project";
const ALICE_UID = "alice_123";
const BOB_UID = "bob_456";

const [emulatorHost, emulatorPortStr] = (process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8085").split(":");
const emulatorPort = parseInt(emulatorPortStr, 10);

before(async () => {
  const rules = fs.readFileSync("./firestore.rules", "utf8");
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules,
      host: emulatorHost,
      port: emulatorPort,
    },
  });
});

after(async () => {
  if (testEnv) {
    await testEnv.cleanup();
  }
});

beforeEach(async () => {
  if (testEnv) {
    await testEnv.clearFirestore();
  }
});

test("Unauthenticated user: cannot read customer data", async () => {
  const unauthDb = testEnv.unauthenticatedContext().firestore();
  await assertFails(unauthDb.collection("users").doc(ALICE_UID).collection("customers").get());
});

test("Authenticated user: cannot read another user's customers", async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await context.firestore().collection("users").doc(BOB_UID).collection("customers").doc("c1").set({
      id: "c1",
      userId: BOB_UID,
      name: "Bob's Customer",
    });
  });

  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  await assertFails(aliceDb.collection("users").doc(BOB_UID).collection("customers").doc("c1").get());
});

test("Authenticated user: can create and read their own customers and dues", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  
  // Alice creates customer
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("customers").doc("cust_1").set({
      id: "cust_1",
      userId: ALICE_UID,
      name: "Aashish Patel",
      whatsappNumber: "9876543210",
      notes: "Regular customer",
      creditLimit: 5000,
      createdAt: Date.now()
    })
  );

  // Alice creates due (pending payment)
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("dues").doc("due_1").set({
      id: "due_1",
      userId: ALICE_UID,
      customerId: "cust_1",
      customerName: "Aashish Patel",
      customerPhone: "9876543210",
      amountInRupees: 200,
      dueDate: "2026-10-15",
      description: "Groceries ledger balance",
      status: "pending",
      createdAt: Date.now()
    })
  );

  // Alice can read her dues
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("dues").get()
  );
});

test("Invalid data: rejecting negative amounts or invalid status", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).collection("dues").doc("due_bad").set({
      id: "due_bad",
      userId: ALICE_UID,
      customerId: "cust_1",
      amountInRupees: -50,
      status: "invalid_status"
    })
  );
});
