const cards = {
software: [
['Parcel validation pipeline','The intake passes a label to the validator. A valid result goes to routing. The validator sends a rejected result to the exception queue.','Intake,Validator,Routing,Exception queue','0>1:submit label,1>2:route valid,1>3:flag invalid'],
['Clinic booking states','A requested booking becomes confirmed on acceptance. A confirmed booking becomes cancelled on withdrawal.','Requested,Confirmed,Cancelled','0>1:accept,1>2:withdraw'],
['Release pipeline retries','Build triggers verification. Verification promotes good builds to staging and sends failed builds back to build.','Build,Verify,Staging','0>1:trigger checks,1>2:promote passing,1>0:retry failed'],
['Read-through product cache','The handler may read the cache and, on a miss, read the repository. The repository fills the cache with the fetched value.','Handler,Cache,Repository','0>1:lookup,0>2:fetch on miss,2>1:populate'],
['Observer subscriptions','A publisher sends updates to a feed. The feed publishes to zero or more subscribers, and each subscriber follows exactly one feed. Apply cardinality to the subscription relationship only.','Feed,Subscriber,Publisher','0>1:publishes to:1 → 0..*,2>0:sends update'],
['Peer review handoff','An author hands a patch to a reviewer. An approved patch goes from the reviewer to the release lead. A rejected patch returns to the author.','Author,Reviewer,Release lead','0>1:request review,1>2:approve,1>0:request revision'],
],
data: [
['Market order relationships','Each order has one customer and at least one line. A customer may have no orders. A line belongs to one order.','Customer,Order,Line','0>1:places:1 → 0..*,1>2:contains:1 → 1..*'],
['Product reference model','A category may contain zero or more products. Each product has exactly one category and each line references one product. A product may appear on no lines.','Category,Product,Order line','0>1:classifies:1 → 0..*,2>1:references:0..* → 1'],
['Track split shipments','An order may be unshipped or generate multiple shipments. Each shipment covers one order and may have several scan events, including none. Each event belongs to one shipment.','Order,Shipment,Scan event','0>1:generates:1 → 0..*,1>2:records:1 → 0..*'],
['Clinic team model','A clinician works in one clinic. Clinics may open with no clinicians. Each visit has one clinician. A clinician may have no visits.','Clinic,Clinician,Visit','0>1:assigns:1 → 0..*,1>2:handles:1 → 0..*'],
['Patient encounter ownership','Every visit has one patient. A patient can have zero or more visits. A visit may have one invoice or none. An invoice covers one visit.','Patient,Visit,Invoice','0>1:attends:1 → 0..*,1>2:generates:1 → 0..1'],
['Model a patient contact','Every patient has exactly one emergency contact record, kept only for that patient. Every contact record belongs to one patient. Every patient also has one home clinic, which may have no assigned patients.','Patient,Emergency contact,Clinic','0>1:has contact:1 → 1,2>0:home clinic:1 → 0..*'],
['Repair an event enrollment model','Each booking points to one visitor and one workshop. A visitor and a workshop may each have zero or many bookings. Draw relationships from visitor and workshop to booking.','Visitor,Workshop,Booking','0>2:registers:1 → 0..*,1>2:receives:1 → 0..*'],
['Library copy assignment','A title describes at least one physical copy. Each copy represents one title and may have zero or many loan records. Each loan refers to one copy.','Title,Copy,Loan','0>1:describes:1 → 1..*,1>2:has loan:1 → 0..*'],
['Geographic aggregation','Each store maps to one city and each city maps to one province. A city may have no stores. A province contains at least one city. Draw arrows in the roll-up direction.','Store,City,Province','0>1:roll up to:0..* → 1,1>2:aggregate to:1..* → 1'],
['Customer history dimension','Each version is assigned to one customer key. A customer key starts with one version and can have many. Each recorded sale references one version. A version can have no sales.','Customer key,Customer version,Sale','0>1:tracks history:1 → 1..*,2>1:uses version:0..* → 1'],
['Extract and quarantine','The loader transfers source rows to staging. Staging publishes validated rows to the warehouse and moves rejected rows to quarantine.','Loader,Staging,Warehouse,Quarantine','0>1:load raw,1>2:publish accepted,1>3:isolate rejected'],
['Consolidate supplier names','Standardization passes normalized names to matching. Matching sends confirmed pairs to merge and ambiguous pairs to review.','Standardize,Match,Merge,Review','0>1:submit normalized,1>2:merge confirmed,1>3:review ambiguous'],
['Subledger reconciliation','Sales and cash receipts each feed the reconciliation report. The report sends unmatched amounts to an investigation queue.','Sales,Receipts,Report,Investigation','0>2:feed sales,1>2:feed receipts,2>3:queue exceptions'],
['Inventory source lineage','Supplier files feed the raw snapshot. The raw snapshot feeds inventory facts and the audit archive separately.','Supplier files,Raw snapshot,Inventory facts,Audit archive','0>1:ingest,1>2:transform,1>3:archive'],
['Retain source event identity','Every event belongs to one source system, and every source may generate any number of events. Each event can produce zero or many derived facts. Each fact traces to one event.','Source system,Event,Derived fact','0>1:emits:1 → 0..*,1>2:derives:1 → 0..*'],
['Audit revised contract versions','An accepted revision points to the prior revision. The latest revision is published to the reporting view, and the publication sends a notification.','Accepted revision,Prior revision,Reporting view,Notification','0>1:supersedes,0>2:publishes,2>3:triggers'],
['Close a data-quality incident','Detection creates a triage item. Triage routes the issue to remediation. Remediation requests verification before the issue is closed.','Detection,Triage,Remediation,Verification','0>1:open item,1>2:assign fix,2>3:verify'],
['Seasonal promotion allocation','Every allocation maps to one promotion and one SKU. Both promotions and SKUs may have no allocations. Draw the arrows from allocation to its referenced records.','Allocation,Promotion,SKU','0>1:uses promotion:0..* → 1,0>2:targets SKU:0..* → 1'],
],
systems: [
['Harbor public request path','The browser connects to the edge proxy. The proxy forwards app traffic to the API. The API queries a private database.','Browser,Edge proxy,API,Database','0>1:connect TLS,1>2:forward request,2>3:query data'],
['Harbor backup replay path','The database writes a full snapshot to backup storage and ships logs to a separate archive. The recovery host reads snapshots and logs.','Database,Backup storage,Log archive,Recovery host','0>1:write snapshot,0>2:ship logs,3>1:read snapshot,3>2:read logs'],
['Harbor service telemetry','The API publishes metrics to a collector. The worker also publishes metrics to the collector. The collector forwards alert events to the incident channel.','API,Worker,Collector,Incident channel','0>2:report API metrics,1>2:report worker metrics,2>3:send alerts'],
['Library access zoning','A branch workstation connects to an application gateway, which calls the catalog. Administrators reach the catalog through a separate bastion.','Branch workstation,App gateway,Catalog,Admin bastion','0>1:open session,1>2:call catalog,3>2:administer'],
['Library certificate renewal','The renewal agent requests a certificate from the issuer. The issuer sends it back. The agent installs it on the library proxy.','Renewal agent,Issuer,Library proxy','0>1:request certificate,1>0:issue certificate,0>2:install'],
['Library identity verification','The library app sends the user to the identity provider. The identity provider authenticates the user and redirects the user to the app callback. Draw the two redirects and the sign-in interaction.','Library app,User,Identity provider','0>2:start authentication,1>2:sign in,2>0:return to callback'],
['Clinic continuity design','The main clinic writes changes to a passive replica. On a declared failover, the traffic switch directs requests to the replica. The primary exports test backups to a separate restore host.','Primary,Passive replica,Traffic switch,Restore host','0>1:replicate writes,2>1:route on failover,0>3:export test backup'],
['Clinic private device telemetry','A bedside device sends readings to a local collector. The collector sends validated readings to the records service and sends invalid readings to review.','Device,Local collector,Records service,Review','0>1:send readings,1>2:send accepted,1>3:queue invalid'],
['Clinic DNS query','The workstation queries its recursive resolver. For this uncached name the resolver queries the authoritative service. The authoritative service returns an address to the resolver.','Workstation,Recursive resolver,Authoritative DNS','0>1:ask for address,1>2:query authority,2>1:answer resolver'],
['Asynchronous render service','The API enqueues a render request. The renderer pulls a request from the queue and writes its rendered file to storage.','Render API,Queue,Renderer,Storage','0>1:enqueue,2>1:poll,2>3:write file'],
['Distributed configuration delivery','The operator publishes configuration to the registry. Agents fetch their assigned settings from that registry. The registry records changes in an audit service.','Operator,Registry,Agents,Audit service','0>1:publish,2>1:fetch settings,1>3:record revisions'],
['Content delivery cache miss','The browser asks the edge cache for a page. The edge requests a copy from the origin on misses. The origin sends the copy back to the edge.','Browser,Edge cache,Origin','0>1:request page,1>2:fetch on miss,2>1:return copy'],
['Controlled egress','The application sends permitted outbound requests to the egress proxy. The proxy either connects to a vendor API or records a blocked request in the audit store.','Application,Egress proxy,Vendor API,Audit store','0>1:request egress,1>2:forward allowed,1>3:log denied'],
['Protect stored exports','The export service requests encryption from a key service. It writes the encrypted export to object storage. A compliance role reads access events from the audit store.','Export service,Key service,Object storage,Compliance role,Audit store','0>1:request encryption,0>2:store ciphertext,3>4:review accesses'],
['Route patch rollout','The patch server sends the candidate to a canary group. Health evaluation reads canary telemetry and authorizes the rollout group.','Patch server,Canary group,Health evaluation,Rollout group','0>1:install candidate,2>1:read telemetry,2>3:authorize rollout'],
['Recover credentials','A user requests recovery through the help portal. The help portal asks the identity team to verify the request. The identity team authorizes the reset service.','User,Help portal,Identity team,Reset service','0>1:request recovery,1>2:request verification,2>3:authorize reset'],
['Bastion administration','An engineer opens a managed bastion session. The bastion connects to the application host and forwards session records to the audit receiver.','Engineer,Bastion,App host,Audit receiver','0>1:start session,1>2:administer,1>3:stream audit'],
['Active-passive health checks','The health checker probes the active and passive instances. Only the active instance serves the load balancer while healthy. Draw the request arrow from the balancer.','Health checker,Active host,Passive host,Load balancer','0>1:probe active,0>2:probe passive,3>1:route requests'],
['Image publication gate','Build pushes an image into quarantine. The scanner reads the image and publishes its result to the approval gate.','Build,Quarantine registry,Scanner,Approval gate','0>1:push image,2>1:pull image,2>3:submit result'],
['Read-write database routing','The API sends writes to the primary. The API sends eligible reads to the read replica. The primary ships changes to the replica.','API,Primary,Read replica','0>1:write,0>2:read,1>2:replicate'],
['Factory alert routing','Sensors publish to an event broker. A detector subscribes to broker events and opens tickets in the responder console.','Sensors,Event broker,Detector,Responder console','0>1:publish,2>1:subscribe,2>3:create ticket'],
['Restore file integrity','The operator retrieves a snapshot from the vault. The operator sends it to an integrity checker, and the checker hands verified snapshots to the restore service.','Operator,Vault,Integrity checker,Restore service','0>1:retrieve,0>2:submit snapshot,2>3:pass verified'],
['Scale an inbound API','The load balancer forwards calls to either of two stateless instances. Both instances share a session store.','Load balancer,Instance A,Instance B,Session store','0>1:route A,0>2:route B,1>3:read A session,2>3:read B session'],
['Isolate public status updates','The incident lead submits an approved message to the publisher. The publisher sends it to the public status site and archives a version in the record store.','Incident lead,Publisher,Status site,Record store','0>1:approve message,1>2:publish,1>3:archive'],
],
business: [
['Museum scope approval','Operations submits a new request to the delivery lead. The delivery lead sends the impact analysis to the sponsor. The sponsor sends a decision back to the delivery lead.','Operations,Delivery lead,Sponsor','0>1:submit request,1>2:send impact,2>1:return decision'],
['Museum rollout dependencies','Staff training and equipment setup must both finish before the pilot. The pilot must finish before full launch. Draw predecessor-to-successor arrows.','Training,Setup,Pilot,Launch','0>2:training prerequisite,1>2:setup prerequisite,2>3:pilot prerequisite'],
['Museum accessibility sign-off','The tester sends findings to the product owner. The product owner sends approved fixes to delivery. After fixes, delivery requests retesting from the tester.','Tester,Product owner,Delivery','0>1:report issues,1>2:authorize fixes,2>0:request retest'],
['Fleet support escalation','The help desk escalates unresolved fleet incidents to operations. Operations assigns vendor faults to the supplier and reports severe incidents to leadership.','Help desk,Operations,Supplier,Leadership','0>1:escalate,1>2:assign vendor fault,1>3:report severity'],
['Fleet request to payment','The procurement lead sends a purchase order to the supplier. The supplier sends an invoice to finance. Finance informs the procurement lead after payment.','Procurement,Supplier,Finance','0>1:issue order,1>2:invoice,2>0:confirm payment'],
['Fleet benefit review','The project lead passes baseline metrics to the analyst. After launch, the analyst passes measured outcomes to the sponsor. The sponsor sends follow-up actions to the project lead.','Project lead,Analyst,Sponsor','0>1:provide baseline,1>2:report outcomes,2>0:request follow-up'],
['Grant data-use approval','The delivery lead submits a proposed data use to the privacy reviewer. The reviewer gives a recommendation to the sponsor. The sponsor sends the agreed conditions to the delivery lead.','Delivery lead,Privacy reviewer,Sponsor','0>1:submit proposal,1>2:recommend conditions,2>0:confirm decision'],
['Grant risk ownership','The coordinator creates a risk for an assigned owner. The owner reports mitigation progress to the coordinator and escalates realized high-impact issues to the sponsor.','Coordinator,Risk owner,Sponsor','0>1:assign response,1>0:report progress,1>2:escalate material issue'],
['Grant steering cadence','Workstream leads submit a summary to the coordinator. The coordinator sends a consolidated pack to steering. Steering sends a decision to the workstream leads.','Workstream leads,Coordinator,Steering','0>1:submit summary,1>2:distribute pack,2>0:communicate decision'],
['Approve an operational exception','Service staff request an exception through operations. Operations sends material exceptions to governance. Governance sends the decision back to operations.','Service staff,Operations,Governance','0>1:raise exception,1>2:escalate decision,2>1:record outcome'],
['Handoff to service desk','Delivery hands the runbook to the service desk. The service desk sends feedback to delivery and shares the approved runbook with support agents.','Delivery,Service desk,Support agents','0>1:handoff runbook,1>0:send feedback,1>2:publish runbook'],
['Publish a vendor evaluation','Procurement sends the scoring matrix to evaluators. Evaluators submit scored bids to the board. The board sends the selection decision to procurement.','Procurement,Evaluators,Board','0>1:issue criteria,1>2:submit scores,2>0:communicate award'],
]
};

const instructions = [
  'Construct the diagram from the requirements.',
  'Complete the diagram by adding the missing relationships.',
  'Repair the incorrect relationship and keep any correct connections.'
];

export const diagramQuestions = Object.entries(cards).flatMap(([module, entries]) => entries.map(([title, context, nodeNames, relationList], index) => {
  const modeIndex = index % 3;
  const nodes = nodeNames.split(',');
  const edges = relationList.split(',').map(item => {
    const [pair, label, cardinality = 'None'] = item.split(':');
    const [from, to] = pair.split('>').map(Number);
    return { from, to, label, cardinality };
  });
  const initial = modeIndex === 0 ? [] : modeIndex === 1 ? edges.slice(0, 1) :
    [{ ...edges[0], from: edges[0].to, to: edges[0].from }, ...edges.slice(1)];
  return {
    id: module + '-diagram-' + String(index + 1).padStart(2, '0'),
    module, format: 'Diagram', title, mode: ['Construction','Completion','Repair'][modeIndex],
    difficulty: modeIndex === 0 ? 'Foundational' : modeIndex === 1 ? 'Intermediate' : 'Advanced',
    prompt: instructions[modeIndex] + ' ' + context,
    nodes, edges, initial
  };
}));
