import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import TutorListItem from '../components/TutorListItem';

const SubjectPage = () => {
  const { subjectName } = useParams();
  const [tutors, setTutors] = useState([
    // Временные данные для теста UI
    { id: 1, name: "Алихан Беріков", rate: "5000", schedule: "Пн, Ср, Пт" },
    { id: 2, name: "Мария Иванова", rate: "4500", schedule: "Вт, Чт" }
  ]);

  return (
    <div className="container-fluid p-4">
      <div className="d-flex align-items-center mb-4">
        <button className="btn btn-light me-3" onClick={() => window.history.back()}>
          <i className="bi bi-arrow-left"></i>
        </button>
        <h3 className="fw-bold m-0">Репетиторы по предмету: {subjectName}</h3>
      </div>

      <div className="row">
        <div className="col-lg-8">
          {tutors.map(tutor => (
            <TutorListItem key={tutor.id} tutor={tutor} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default SubjectPage;