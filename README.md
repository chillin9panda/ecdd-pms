## Steps to run:
### Frontend:
Requires: 
- NodeJs 25.0.0+
- npm
  
1. Open a terminal to the project path
2. Go inside frontend/
3. Install dependencies: `npm install`
4. Run: `npm run dev`

### Database:
Requires:
- Mariadb Server 12.2.2+

1. Open a bash terminal
2. go to /backend
3. run `./db_setup.sh`

Alternative:
1. Open a terminal
2. Run: `mariadb -u root -p`
3. Enter password
4. Create user `panda@localhost` with password `7529`
5. Grant and full previlages to user


### Backend:
Requires: 
- Jdk26+
- maven 3.9.16+

1. Open a separate terminal from the front end
2. Go inside backend/
3. Install Dependencies: `mvn clean install`
4. Run server: `mvn spring-boot:run`


- Open a browser
- go to `http://localhost:5173`
- Default username:   `chillin9panda`
- Default Password: `ecdd@1234`
