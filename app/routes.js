import { index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.jsx"),
  route("/view/:imgName", "routes/view.jsx"),
  route("/test", "routes/test.jsx")//,
  // route("about", "routes/about.jsx"), etc.
];
