import { useState } from "react";
import "../app.css";

export default function DataPanel({ deleteImage }) {
  const [isEditing, setIsEditing] = useState(false);

  function toggleEdit () {
    setIsEditing(!isEditing);
  }

  return <div className="view-data-panel">
    <h1 className="view-data-logo">{isEditing ? "Edit" : "View"}</h1>
    <hr/>
    <div className="view-data-metadata-container">
      <span className="view-data-subtext">Metadata</span>
      
      <div className="view-data-entry-author-container">
        <span className="view-data-entry-text">Author</span>
        { isEditing
          ? <input className="view-data-entry-box" type="text"></input>
          : null}
      </div>

      <div className="view-data-entry-tags-container">
        <div className="view-data-entry-tags-input-container">
          <span className="view-data-entry-text">Tags</span>
          { isEditing
            ? <input className="view-data-entry-box" type="text"></input>
            : null
          }
        </div>
        <div className="view-data-tag-list-container">
          Tag1

          Tag2
        </div>
      </div>

      <div className="view-data-entry-notes-container">
        <span className="view-data-entry-text">Notes</span>
        { isEditing
          ? <textarea className="view-data-note-entry-box"></textarea>
          : null
        }
      </div>

      {isEditing ? <div className="view-data-entry-archive-container">
        <span className="view-data-entry-text">Archived</span> <input className="view-data-archive-checkbox" type="checkbox"></input>
      </div> : null}
    </div>
    <hr/>
    <div className="view-data-button-container">
      <button className="view-data-button" onClick={deleteImage}>Delete</button>
      <button className="view-data-button" onClick={toggleEdit}>Edit</button>
    </div>
  </div>;
}