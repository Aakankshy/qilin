import { useEffect, useState } from "react";
import "../app.css";
import Thumbnail from "./thumbnail";
import { Link } from "react-router";

const Gallery = ({ scaleFactor, pasteImage, currImgPaths }) => {
  const [currPathNames, setCurrPathNames] = useState({});

  useEffect(() => {
    async function associateNames (imgPaths) {
      const tempImgPaths = {};

      const promises = imgPaths.map(async path => {
        tempImgPaths[path] = await window.electronAPI.getFileName(path);
      });

      await Promise.all(promises);
      setCurrPathNames(tempImgPaths);
    }

    associateNames(currImgPaths);
  }, [currImgPaths]);

  const imgPathToName = (path) => {
    return currPathNames[path];
  }

  return (
    <div className="home-gallery">
      <button className="gallery-paste-button" onClick={pasteImage}>+</button>
      {/* <button onClick={clearData}>User Data</button> */}

      <div className="gallery-thumbnail-container">
        {
          currImgPaths.length !== 0
          ? currImgPaths.map((imgPath, idx) => <Link key={idx} to={`/view/${imgPathToName(imgPath)}`}><Thumbnail scaleFactor={scaleFactor} imgPath={imgPath} /></Link>)
          : <div className="gallery-empty-text">No reference images yet!</div>
        }
      </div>
    </div>
  );
}

export default Gallery;