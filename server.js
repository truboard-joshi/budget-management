process.env.BABEL_ENV = "development";
process.env.NODE_ENV = "development";

const express = require("express");
const bodyParser = require("body-parser");
var cors = require("cors");

const app = express();

var allowlist = ["http://localhost:3000", "https://unified-dev.trugreen.ai"];
var corsOptionsDelegate = function (req, callback) {
  var corsOptions = {
    methods: ["GET", "PUT", "POST", "DELETE", "OPTIONS"], // to works well with web app, OPTIONS is required
    allowedHeaders: ["Content-Type", "Authorization"], // allow json and token in the headers
  };
  if (allowlist.indexOf(req.header("Origin")) !== -1) {
    corsOptions = { ...corsOptions, origin: true }; // reflect (enable) the requested origin in the CORS response
  } else {
    corsOptions = { ...corsOptions, origin: false }; // disable CORS for this request
  }
  callback(null, corsOptions); // callback expects two parameters: error and options
};

app.use(cors(corsOptionsDelegate)); // cors for all the routes of the application
app.options("*", cors(corsOptionsDelegate));

const morgan = require("morgan");
app.use(morgan("combined"));

const port = process.env.NODE_PORT || 3000;

const html = __dirname + "/dist";
app
  .use(bodyParser.json())
  // Static content
  .use(express.static(html))
  // Default route
  .use("/budget-management/*", function (req, res) {
    res.sendFile(html + "/budget-management/index.html");
  })
  // Start server
  .listen(port, function () {
    console.log("Port: " + port);
    console.log("Html: " + html);
  });
