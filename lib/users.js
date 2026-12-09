const names = ["Soum","Diya","Rohan","Ananya","Kabir","Meera","Ishaan","Sara","Vivaan","Tara",
  "Arjun","Riya","Dev","Nisha","Karan","Pooja","Neil","Isha","Rahul","Sneha"];

export const users = [
  { id: "m1", username: "manager", password: "manager123", name: "Manager", role: "manager" },
  ...names.map((n, i) => ({
    id: `e${i + 1}`,
    username: n.toLowerCase(),
    password: "pass123",
    name: n,
    role: "employee",
  })),
];