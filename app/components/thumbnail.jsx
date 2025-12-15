import { useEffect, useState } from "react";

const Thumbnail = ({ imgPath, scaleFactor }) => {
  const SCALE_CONVERSIONS = {1: 1, 2: 2, 3: 4, 4: 8};

  // 43rem usable gallery space
  // 8x8 - 5.37500rem
  // 4x4 - 10.75rem
  // 2x2 - 21.5rem
  // 1x1 - 43rem

  return (
  <div
    className="gallery-thumbnail-box"
    style={{
      "width": `${5 * SCALE_CONVERSIONS[scaleFactor]}rem`,
      "height": `${5 * SCALE_CONVERSIONS[scaleFactor]}rem`
    }}>
    <img className="gallery-thumbnail" src={imgPath}/>
  </div>
  );
}

export default Thumbnail;