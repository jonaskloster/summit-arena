# Henter planlagte avganger for én dag fra Entur, og lagrer dem i buss.json. Kjør lag.py etterpå.
# Tidene kommer fra avgangstavla til holdeplassen. Reiseplanleggeren utelater avganger når en annen buss er fremme like tidlig.
import json,sys,collections,datetime; sys.path.insert(0,'.')
from entur import gql
DAG='2027-03-11'
FRA,TIL='NSR:Quay:73103','NSR:StopPlace:61282' # Studentersamfundet, plattform 2 (sørover) og Sluppen
r=gql('{quay(id:"%s"){estimatedCalls(startTime:"%sT05:00:00+01:00",timeRange:68340,numberOfDepartures:2000){aimedDepartureTime forBoarding cancellation destinationDisplay{frontText} serviceJourney{line{publicCode} passingTimes{quay{id stopPlace{id}} departure{time} arrival{time} forAlighting}}}}}'%(FRA,DAG))
if r.get('errors'): sys.exit(json.dumps(r['errors'])[:400])
minutt=lambda t:int(t[:2])*60+int(t[3:5]); a=[]
for c in r['data']['quay']['estimatedCalls']:
    linje=c['serviceJourney']['line']['publicCode']
    if linje not in ('1','2') or not c['forBoarding'] or c['cancellation']: continue
    stopp=c['serviceJourney']['passingTimes']; i=next((k for k,s in enumerate(stopp) if s['quay']['id']==FRA),None)
    til=next((s for s in stopp[i+1:] if (s['quay']['stopPlace'] or {}).get('id')==TIL and s['forAlighting']),None) if i is not None else None
    if til: a.append([c['aimedDepartureTime'][11:16],linje,c['destinationDisplay']['frontText'],(minutt(til['arrival']['time'])-minutt(stopp[i]['departure']['time']))%1440])
a.sort()
# veien bussen kjører, og gangveien fra Sluppen til arenaen
t=gql('{trip(from:{place:"NSR:StopPlace:42660"},to:{coordinates:{latitude:63.39706,longitude:10.39546},name:"Sluppen Arena"},dateTime:"%sT12:00:00+01:00",numTripPatterns:12){tripPatterns{legs{mode duration distance pointsOnLink{points} line{publicCode} toPlace{name}}}}}'%DAG)['data']['trip']['tripPatterns']
for p in t:
    buss=[l for l in p['legs'] if l['mode']=='bus']; gange=[l for l in p['legs'] if l['mode']=='foot']
    if len(buss)==1 and buss[0]['line']['publicCode'] in ('1','2') and buss[0]['toPlace']['name']=='Sluppen': break
else: sys.exit('fant ingen direkte buss')
json.dump({'kilde':f'Entur, rutetider for AtB {DAG}, hentet {datetime.date.today()} (NLOD)','buss':buss[0]['pointsOnLink']['points'],'gange':[l['pointsOnLink']['points'] for l in gange],'avganger':a},open('buss.json','w'),ensure_ascii=False)
print(len(a),'avganger, første',a[0][0],'siste',a[-1][0],'| reisetid i minutter',dict(collections.Counter(x[3] for x in a)),'| gange',round(sum(l['duration'] for l in gange)/60),'min',round(sum(l['distance'] for l in gange)),'m'); print(sorted({(x[1],x[2]) for x in a}))
