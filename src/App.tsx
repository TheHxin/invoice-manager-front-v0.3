import {Routes, Route} from "react-router"

import Invoice from "./Invoice";
import LoginPage from "./Login";
import Analysis from "./Analysis";

export default function App(){
  return(
    <Routes>
      <Route path="/" element={<Invoice></Invoice>}></Route>
      <Route path="/login" element={<LoginPage></LoginPage>}></Route>
      <Route path="/analysis" element={<Analysis></Analysis>}></Route>
    </Routes>
  );
}