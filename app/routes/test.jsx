import { useEffect, useState } from 'react';
import Thumbnail from "../components/thumbnail";
import { Link } from "react-router-dom";

const Test = () => {
  const [currImgPaths, setCurrImgPaths] = useState([]);

  useEffect(() => {
    async function reqPaths () {
      const paths = await window.electronAPI.getAllPaths();
      setCurrImgPaths(paths.map(path => `media://${path}`));
    }

    reqPaths();
  });

  const handleClick = async () => {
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

  return (
    <div>
      <button onClick={handleClick} className="flex bg-violet-500 hover:bg-violet-600 active:bg-violet-700 text-white pt16 px-6 py-2 m-3 mb-12 items-center justify-center">Add Image</button>
      <button onClick={clearData} className="flex bg-violet-500 hover:bg-violet-600 active:bg-violet-700 text-white pt16 px-6 py-2 m-3 mb-12 items-center justify-center">Clear User Data</button>
      <Link to="/"><p className="bg-rose-800 m-3 text-white pt16 px-6 py-2">Head Back</p></Link>
      {
        currImgPaths.length !== 0 
        ? currImgPaths.map((imgPath, idx) => <div key={idx} className="inline-block m-3"><Thumbnail imgPath={imgPath} /></div>)
        : <div className='m-3'>No reference images yet!</div>
      }
    </div>
  );
}

export default Test;