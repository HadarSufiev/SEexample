# Introduction 
This project is designed to support a bridal instructor and brides in their learning process.
 The system enables personal connection between the instructor and the bride,
  provides access to relevant materials, offers information and resources, 
  and allows the planning of a personalized learning path. 
  The project’s goal is to create an accessible and organized platform that enhances communication, guidance, and preparation for the bride.

-------------------------------------------------------------------------------------------------------------------------

#instructions for first environment building from repo:
install python/pycharm
install docker in you pycharm

1. copy the clone link from this repos
2. open pycharm and clone the repos code by paste the link
3. sometimes you need to use a passward (you have to create a token in azure devops and paste the token you have created)
4. confirm the suggestion of building libraries by requirement.txt file
5. open terminal in python and running the command: docker-compose down -v  
6. to buils your db environment rum the command: docker-compose up -d --build 
7. run the application from your browzer with :  http://localhost 
 
-------------------------------------------------------------------------------------------------------------------------



#instructions for developer who has already the environment
1. enter the local dir where the project is
if the schema is changed:
2. open terminal in python and running the command: docker-compose down -v  //important when db schema changed
3. to buils your db environment rum the command: docker-compose up -d --build //rebuild environment 



#running the project
right click on index.html choose OpenIn Browzer, choose the browzer


#comments:

#python interpeter error 
- go to file->setting, choose from left your project, under it choose the python interpeter, and add local interpeter
#python missing library
rum the required pip install and adding the library to requiements.txt file 
to run a pip unstall command from (venv) run the commands: 
a. Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned (that for permissions)
b. .\venv\Scripts\Activate.ps1 (thats for powershell)
#preparing requirement.txt 
to create requirements file, with the commands we need for the project we have to run the next command in the terminal with (ven):
pip freeze > requirements.txt
and then we have to push this file into the repos

#gitignore
to prevent pycharm to refer the configuration files in commit, we create gitignore. file with the definations of all the files we want to ignore when we do commit.

#applicatiמ
 לכניסה לאיזור האישי לבנתיים מוגדר
 Mock Authentication : username: test passward:12345


 #kafka

 to check topics: (from cmd/powershell)
 docker exec -it kafka kafka-topics --list --bootstrap-server localhost:9092

to create topics (from cmd/powershell)
docker exec -it kafka kafka-topics --create --topic customer_requests --bootstrap-server localhost:9092 --partitions 1 --replication-factor 1


#comments 
to run all pip install in requirement.txt run the command:
pip install -r requirements.txt

