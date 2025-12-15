import "../app.css";

export default function DisplayPanel({ imgPath }) {
  return <div className="view-display-panel">
    <img className="view-display-image" src={imgPath}/>
  </div>;
}