const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

/* -------------------- DATABASE CONNECTION -------------------- */

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch((err) => console.log(err));


/* -------------------- PRODUCT MODEL -------------------- */

const productSchema = new mongoose.Schema({
  name: String,
  category: String,
  price: Number,
  quantity: Number
});

const Product = mongoose.model("Product", productSchema);


/* -------------------- ROUTES -------------------- */

/* Add Product */
app.post("/products", async (req, res) => {
  try {
    const product = new Product(req.body);
    const savedProduct = await product.save();
    res.json(savedProduct);
  } catch (error) {
    res.status(500).json(error);
  }
});


/* View All Products */
app.get("/products", async (req, res) => {
  const products = await Product.find();
  res.json(products);
});


/* Update Product */
app.put("/products/:id", async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );
  res.json(product);
});


/* Delete Product */
app.delete("/products/:id", async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ message: "Product deleted" });
});


/* Search Product */

app.get("/search", async (req, res) => {

  const query = req.query.q;

  const products = await Product.find({
    $or: [
      { name: { $regex: query, $options: "i" } },
      { category: { $regex: query, $options: "i" } }
    ]
  });

  res.json(products);
});


/* Home Route */
app.get("/", (req, res) => {
  res.send("Inventory API Running");
});


/* -------------------- SERVER -------------------- */

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});