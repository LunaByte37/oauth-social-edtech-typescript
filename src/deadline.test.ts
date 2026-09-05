import assert from "node:assert/strict";
import { deadlineStatus } from "./deadline.js";
const course = { id: "algebra", title: "Algebra", deadline: "2026-09-10T12:00:00Z" };
assert.equal(deadlineStatus(course, new Date("2026-09-08T11:59:00Z")), "open");
assert.equal(deadlineStatus(course, new Date("2026-09-10T11:00:00Z")), "due");
assert.equal(deadlineStatus(course, new Date("2026-09-11T00:00:00Z")), "late");
console.log("deadline decisions pass");
