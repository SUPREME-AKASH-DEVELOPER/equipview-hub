import { Link, Route, Routes } from "react-router-dom";
import { Meta } from "./ui";
import Home from "./Home";

const Lost = () => (
  <main className="paper p-table grid min-h-screen place-items-center px-6 text-center">
    <div>
      <h1 className="text-5xl sm:text-7xl">Not on this sheet</h1>
      <p className="mt-4 text-lg text-soft">There is no page at this address.</p>
      <Link to="/" className="btn mt-7">Back to EquipView</Link>
    </div>
  </main>
);

export const Pages = () => (
  <>
    <Meta />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="*" element={<Lost />} />
    </Routes>
  </>
);
