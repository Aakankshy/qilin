import { useEffect, useState } from "react";
import "../app.css";
import { Link, useNavigate, useParams } from "react-router";
import DisplayPanel from "../components/display_panel";
import DataPanel from "../components/data_panel";

export default function View() {
  // Params consists of "imgName" only
  const params = useParams();
  const navigate = useNavigate();

  const [currImgPath, setCurrImgPath] = useState(null);
  const [dataIsShown, setDataIsShown] = useState(false);

  useEffect(() => {
    async function retrievePath () {
      setCurrImgPath(`media://${await window.electronAPI.getNamePath(params.imgName)}`);
    }

    retrievePath();
  }, [currImgPath]);

  async function deleteImage () {
    await window.electronAPI.clearEntry(currImgPath);
    navigate("/");
  }

  function toggleData () {
    setDataIsShown(!dataIsShown);
  }

  return <div className="view-container">
    <Link to={"/"}>
      <button className="view-back-button">{"\<"}</button>
    </Link>

    <div className={`view${dataIsShown ? "" : " collapsed"}`}>
      <DisplayPanel imgPath={currImgPath}/>
      <button className="view-data-toggle-button" onClick={toggleData}>{dataIsShown ? ">>" : "<<"}</button>
      {dataIsShown ? <DataPanel deleteImage={deleteImage}/> : null}
    </div>
  </div>;
}
