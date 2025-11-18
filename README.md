
## Server for payments


### Tech Stack
 - `postgres` 
 - `golang`


**Requirements**
  install the following dependencies: 
  ```shell
+    npm install pg express nodemon cors
  ```


### FOOTNOTES
here im using `ts-node-dev` just to speed up the development, but for production i still need to use `tsc` for compilation to improve performance, because `tsc` compiled the files before it run and its good.

**docker command for running `postgres`:** ` docker run --name privasea -e POSTGRES_PASSWORD=privasea -e POSTGRES_USER=raazy -e POSTGRES_DB=priva -p 5000:5432 -d postgres`

**using `node-pg-migrate`**

 - `npm run migrate create create_users` to create a migrations



 ### Stealth Payment Workflow

   
 sender -> owned recipient meta-addreses ->  generate recipient stealth address -> transfer fund -> recipient ;

 recipient -> have meta-address -> check any transfer to their