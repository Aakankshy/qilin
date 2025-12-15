import "../app.css";
import { useEffect, useState } from "react";
import { Link } from "react-router";

const Sidebar = ({ scaleFactor, setScaleFactor }) => {
  const [tags, setTags] = useState([]);
  const [currCategory, setCurrCategory] = useState(0);

  const handleClick = (event) => {
    // Category selection logic
    const targetElem = event.target;
    
    const index = targetElem.getAttribute('idx');
    if (index !== null) {
      setCurrCategory(Number(index));
    }
  }

  const handleSlide = (event) => {
    setScaleFactor(event.target.value)
  }

  return (
    <div className="home-sidebar" onClick={handleClick}>
      {/* vv logo vv */}
      <h1 className="sidebar-logo">Qilin</h1> 
      <hr/>
      <div className="sidebar-special-tag-container">
        <span className="sidebar-subtext">Collections</span>
        <div idx="0" className={`sidebar-tag${currCategory === 0 ? " selected" : ""}`}>Gallery</div>
        <div idx="1" className={`sidebar-tag${currCategory === 1 ? " selected" : ""}`}>Archived</div>
      </div>
      <hr/>
      <div className="sidebar-tag-container">
        <span className="sidebar-subtext">Tags</span>
        {/* TODO: Dynamically create this list by getting a prop from an sqlite read.
            In the map function, pass in 'idx+1' instead of hardcoded values 2-4. */}
        <div idx="2" className={`sidebar-tag${currCategory === 2 ? " selected" : ""}`}>Tag 1</div>
        <div idx="3" className={`sidebar-tag${currCategory === 3 ? " selected" : ""}`}>Tag 2</div>
        <div idx="4" className={`sidebar-tag${currCategory === 4 ? " selected" : ""}`}>Tag 3</div>
      </div>
      <hr/>
      <div className="sidebar-scale-container">
        <span className="sidebar-subtext">Image Scale</span>
        <input
          className="sidebar-slider" type="range"
          min="1" max="4" step="1" value={scaleFactor}
          onChange={handleSlide}/>
      </div>
      <span className="sidebar-subtext">@Aakankshy <Link to="/test">Head to Test</Link></span>
    </div>
  );
}

export default Sidebar;