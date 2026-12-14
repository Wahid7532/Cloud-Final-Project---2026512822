module.exports = async function (context, eventHubMessages) {
   const docs = [];


   eventHubMessages.forEach((message, i) => {
       let data = message;
       if (typeof data === 'string') {
           try {
               data = JSON.parse(data);
           } catch (err) {
               context.log.error('Not valid JSON, skipped:', message);
               return;
           }
       }


       const props = (context.bindingData.systemPropertiesArray || [])[i] || {};
       const deviceId = props['iothub-connection-device-id'] || 'unknown';


       docs.push({
           id: `${context.invocationId}-${i}`,
           deviceId: deviceId,
           temperature: data.temperature,
           humidity: data.humidity,
           highTemp: data.temperature > 30,
           receivedAt: new Date().toISOString()
       });
   });


   context.bindings.outputDocuments = docs;
   context.log(`Saved ${docs.length} reading(s) to Cosmos DB`);
};
