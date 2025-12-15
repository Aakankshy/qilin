import Sidebar from "../components/sidebar";
import Gallery from "../components/gallery";
import { useState, useEffect } from "react";

export default function Home() {
  const DEFAULT_SCALE = 2;

  const [scaleFactor, setScaleFactor] = useState(DEFAULT_SCALE);
  const [currImgPaths, setCurrImgPaths] = useState([]);

  const pasteImage = async () => {
    const result = await window.electronAPI.readClipboard();
    
    if (result) {
      console.log(`Pasted to path: '${result}'`); 
      setCurrImgPaths(prevImgPaths => [...prevImgPaths, `media://${result}`]);
    } else {
      console.log("Paste failed!");
    }
  }

  const clearData = async () => {
    await window.electronAPI.clearUserData();
  }

  useEffect(() => {
    // Read through all image paths to render images
    async function reqPaths () {
      const paths = await window.electronAPI.getAllPaths();
      setCurrImgPaths(paths.map(path => `media://${path}`));
    }

    reqPaths();

    // Event listener for Ctrl + V as another way of pasting images
    const handleKeyDown = (event) => {
      if (event.ctrlKey && (event.key === 'v' || event.key === 'V')) {
        pasteImage();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [currImgPaths]);

  return <div className="home-container">
    <div className="home">
      <Sidebar scaleFactor={scaleFactor} setScaleFactor={setScaleFactor}/>
      <Gallery scaleFactor={scaleFactor} pasteImage={pasteImage} currImgPaths={currImgPaths}/>
    </div>
  </div>;
}
