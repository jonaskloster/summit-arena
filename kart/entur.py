import json,subprocess,collections
def gql(q):
    r=subprocess.run(['curl','-s','-m','40','-H','Content-Type: application/json','-H','ET-Client-Name: sketch-map','--data',json.dumps({'query':q}),'https://api.entur.io/journey-planner/v3/graphql'],capture_output=True,text=True).stdout
    return json.loads(r)
