import React from "react";

const TutorListItem = ({ tutor }) => {
  return (
    <div className="card-custom p-3 mb-3 d-flex align-items-center justify-content-between shadow-sm">
      <div className="d-flex align-items-center">
        <div
          className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3"
          style={{ width: "50px", height: "50px" }}
        >
          <i className="bi bi-person-fill fs-4"></i>
        </div>
        <div>
          <h6 className="fw-bold mb-1">{tutor.name}</h6>
          <p className="text-secondary small mb-0">
            <i className="bi bi-calendar3 me-1"></i> {tutor.schedule}
          </p>
        </div>
      </div>
      <div className="text-end">
        <div className="fw-bold text-primary mb-1">{tutor.rate} ₸/час</div>
        <button className="btn btn-primary btn-sm px-4 rounded-pill">
          Записаться
        </button>
      </div>
    </div>
  );
};

export default TutorListItem;
