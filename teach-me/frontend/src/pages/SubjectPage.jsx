import { Link } from "react-router-dom";

const SubjectCard = ({ title, icon, color }) => {
  return (
    <Link to={`/subject/${title}`} className="text-decoration-none">
      <div className="card-custom p-4 text-center d-flex flex-column align-items-center h-100 shadow-sm">
        {/* ... твой текущий код иконки и заголовка ... */}
      </div>
    </Link>
  );
};
