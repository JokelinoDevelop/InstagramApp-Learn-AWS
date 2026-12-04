Notes on what I have done for the first sprint:

I have set up 2 lambda functions, one is for getting a presigned url for inserting of an image into S3 which also creates a record in DynamoDB with status "pending_upload".
We can use the presigned url to put an image into S3, the presigned url strictly validates and is singed with the content type and filename we have sent before receving the presigned url, 
so if we try to send a different file than the one we defined when we sent the metadata for our presigned url to be generated , the operation fails and the file won't be saved into S3.
Lambda's also log events in cases of a failure and success of an event so we can easily debug if something goes wrong in CloudWatch

An API Gateway with POST and GET request mappings points to the respective lambda's which enables us to invoke the lambdas through HTTP calls. 

Regarding permissions I have followed the least-privilige permission model so each aws resource we have only contains the least privileges that he needs for performing his action

Things to do in the next sprint's:
- Add some way to listen on an ingested object into s3 so we can invoke a lambda to update the status of the saved DynamoDB record for the image 
- Add auth
- Revise on how permissions work across aws resourecs