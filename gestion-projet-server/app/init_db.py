from .database import SessionLocal, engine, Base
from . import models
from . import auth

def init_db():
    # Reset database (drop and recreate)
    print("Dropping existing tables...")
    Base.metadata.drop_all(bind=engine)
    print("Creating tables...")
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        # Create users
        print("Creating demo users...")
        eli = models.User(
            email="eli@example.com",
            name="Eli Moktar",
            password_hash=auth.get_password_hash("password123")
        )
        mentor = models.User(
            email="mentor@example.com",
            name="Michel Mentor",
            password_hash=auth.get_password_hash("password123")
        )
        student = models.User(
            email="student@example.com",
            name="Alice Étudiante",
            password_hash=auth.get_password_hash("password123")
        )
        
        db.add_all([eli, mentor, student])
        db.commit()
        db.refresh(eli)
        db.refresh(mentor)
        db.refresh(student)

        # Create project 1
        print("Creating project 'Refonte du site vitrine'...")
        project1 = models.Project(
            title="Refonte du site vitrine",
            description="Refonte complète du site internet vitrine de l'école pour intégrer la nouvelle charte graphique et améliorer les performances.",
            owner_id=eli.id
        )
        # Add participants
        project1.participants.append(eli)
        project1.participants.append(mentor)
        project1.participants.append(student)
        db.add(project1)
        db.commit()
        db.refresh(project1)

        # Add tasks to project 1
        print("Adding tasks to project 1...")
        task1 = models.Task(
            title="Préparer la base de données",
            description="Modéliser et créer la structure de la base de données SQL pour le nouveau site.",
            status="done",
            project_id=project1.id,
            assigned_user_id=eli.id
        )
        task2 = models.Task(
            title="Rédiger le cahier des charges",
            description="Définir précisément le périmètre fonctionnel et technique du projet.",
            status="done",
            project_id=project1.id,
            assigned_user_id=mentor.id
        )
        task3 = models.Task(
            title="Conception des maquettes Figma",
            description="Créer les interfaces utilisateur pour mobile et desktop conformément à la charte graphique.",
            status="in_progress",
            project_id=project1.id,
            assigned_user_id=student.id
        )
        task4 = models.Task(
            title="Développement de la page d'accueil",
            description="Intégrer les éléments visuels de la maquette de la page d'accueil en HTML/CSS/React.",
            status="todo",
            project_id=project1.id,
            assigned_user_id=None
        )
        db.add_all([task1, task2, task3, task4])

        # Create project 2
        print("Creating project 'Sécurité de l'infrastructure'...")
        project2 = models.Project(
            title="Sécurité de l'infrastructure",
            description="Audit de sécurité et renforcement des serveurs contre les attaques externes (DDoS, injections SQL, ports ouverts).",
            owner_id=mentor.id
        )
        project2.participants.append(mentor)
        project2.participants.append(eli)
        db.add(project2)
        db.commit()
        db.refresh(project2)

        # Add tasks to project 2
        print("Adding tasks to project 2...")
        task5 = models.Task(
            title="Audit de vulnérabilités Nmap & OpenVAS",
            description="Scanner l'infrastructure à la recherche de ports ouverts et de failles connues sur les services.",
            status="in_progress",
            project_id=project2.id,
            assigned_user_id=mentor.id
        )
        task6 = models.Task(
            title="Rapport de test d'intrusion (Pen-test)",
            description="Rédiger un rapport complet des vulnérabilités exploitées et proposer des correctifs.",
            status="todo",
            project_id=project2.id,
            assigned_user_id=eli.id
        )
        db.add_all([task5, task6])
        db.commit()
        
        print("Database initialized successfully with demo data!")
        
    except Exception as e:
        db.rollback()
        print(f"Error initializing database: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    init_db()
