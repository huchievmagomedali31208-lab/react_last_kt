import connectDB from "./server/src/config/db.js";
import Book from "./server/src/models/Book.js";
import Category from "./server/src/models/Category.js";
import examples from "./examples.mjs";

process.chdir("server");
process.env.PORT = new URL(process.env.REACT_APP_API).port;
process.loadEnvFile(".env");

await connectDB();
if (await Book.countDocuments() === 0) {
  for (const item of examples) {
    const name = item.category;
    const category = await Category.findOne({ name }) || await Category.create({ name });
    await Book.create({ ...item, category: category._id });
  }
}
await Book.db.close();
await import("./server/app.js");
