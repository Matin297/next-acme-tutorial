// This file contains placeholder mock data
import "temporal-polyfill/full/global";
import bcrypt from "bcrypt";

const USER_ID = "410544b2-4001-4271-9855-fec4b6a6442a";

const users = [
  {
    id: USER_ID,
    name: "User",
    email: "user@nextmail.com",
    role: "admin" as const,
    password: bcrypt.hashSync("123456", 10),
  },
];

const customers = [
  {
    id: "d6e15727-9fe1-4961-8c5b-ea44a9bd81aa",
    name: "Evil Rabbit",
    email: "evil@rabbit.com",
    imageUrl: "",
    userId: USER_ID,
  },
  {
    id: "3958dc9e-712f-4377-85e9-fec4b6a6442a",
    name: "Delba de Oliveira",
    email: "delba@oliveira.com",
    imageUrl: "",
    userId: USER_ID,
  },
  {
    id: "3958dc9e-742f-4377-85e9-fec4b6a6442a",
    name: "Lee Robinson",
    email: "lee@robinson.com",
    imageUrl: "",
    userId: USER_ID,
  },
  {
    id: "76d65c26-f784-44a2-ac19-586678f7c2f2",
    name: "Michael Novotny",
    email: "michael@novotny.com",
    imageUrl: "",
    userId: USER_ID,
  },
  {
    id: "CC27C14A-0ACF-4F4A-A6C9-D45682C144B9",
    name: "Amy Burns",
    email: "amy@burns.com",
    imageUrl: "",
    userId: USER_ID,
  },
  {
    id: "13D07535-C59E-4157-A011-F8D2EF4E0CBB",
    name: "Balazs Orban",
    email: "balazs@orban.com",
    imageUrl: "",
    userId: USER_ID,
  },
];

const invoices: {
  userId: string;
  customerId: string;
  amount: number;
  status: "pending" | "paid";
  date: Temporal.Instant;
}[] = [
  {
    userId: USER_ID,
    customerId: customers[0].id,
    amount: 15795,
    status: "pending",
    date: Temporal.Instant.from(new Date("2022-12-06").toISOString()),
  },
  {
    userId: USER_ID,
    customerId: customers[1].id,
    amount: 20348,
    status: "pending",
    date: Temporal.Instant.from(new Date("2022-11-14").toISOString()),
  },
  {
    userId: USER_ID,
    customerId: customers[4].id,
    amount: 3040,
    status: "paid",
    date: Temporal.Instant.from(new Date("2022-10-29").toISOString()),
  },
  {
    userId: USER_ID,
    customerId: customers[3].id,
    amount: 44800,
    status: "paid",
    date: Temporal.Instant.from(new Date("2023-09-10").toISOString()),
  },
  {
    userId: USER_ID,
    customerId: customers[5].id,
    amount: 34577,
    status: "pending",
    date: Temporal.Instant.from(new Date("2023-08-05").toISOString()),
  },
  {
    userId: USER_ID,
    customerId: customers[2].id,
    amount: 54246,
    status: "pending",
    date: Temporal.Instant.from(new Date("2023-07-16").toISOString()),
  },
  {
    userId: USER_ID,
    customerId: customers[0].id,
    amount: 666,
    status: "pending",
    date: Temporal.Instant.from(new Date("2023-06-27").toISOString()),
  },
  {
    userId: USER_ID,
    customerId: customers[3].id,
    amount: 32545,
    status: "paid",
    date: Temporal.Instant.from(new Date("2023-06-09").toISOString()),
  },
  {
    userId: USER_ID,
    customerId: customers[4].id,
    amount: 1250,
    status: "paid",
    date: Temporal.Instant.from(new Date("2023-06-17").toISOString()),
  },
  {
    userId: USER_ID,
    customerId: customers[5].id,
    amount: 8546,
    status: "paid",
    date: Temporal.Instant.from(new Date("2023-06-07").toISOString()),
  },
  {
    userId: USER_ID,
    customerId: customers[1].id,
    amount: 500,
    status: "paid",
    date: Temporal.Instant.from(new Date("2023-08-19").toISOString()),
  },
  {
    userId: USER_ID,
    customerId: customers[5].id,
    amount: 8945,
    status: "paid",
    date: Temporal.Instant.from(new Date("2023-06-03").toISOString()),
  },
  {
    userId: USER_ID,
    customerId: customers[2].id,
    amount: 1000,
    status: "paid",
    date: Temporal.Instant.from(new Date("2022-06-05").toISOString()),
  },
];

const revenue = [
  { userId: USER_ID, month: "Jan", revenue: 2000 },
  { userId: USER_ID, month: "Feb", revenue: 1800 },
  { userId: USER_ID, month: "Mar", revenue: 2200 },
  { userId: USER_ID, month: "Apr", revenue: 2500 },
  { userId: USER_ID, month: "May", revenue: 2300 },
  { userId: USER_ID, month: "Jun", revenue: 3200 },
  { userId: USER_ID, month: "Jul", revenue: 3500 },
  { userId: USER_ID, month: "Aug", revenue: 3700 },
  { userId: USER_ID, month: "Sep", revenue: 2500 },
  { userId: USER_ID, month: "Oct", revenue: 2800 },
  { userId: USER_ID, month: "Nov", revenue: 3000 },
  { userId: USER_ID, month: "Dec", revenue: 4800 },
];

export { users, customers, invoices, revenue };
