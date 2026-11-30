export const examples = {
  'Person: missing name / bad email': {
    shapes: `@prefix sh: <http://www.w3.org/ns/shacl#> .
@prefix ex: <http://example.org/> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

ex:PersonShape a sh:NodeShape ;
  sh:targetClass ex:Person ;
  sh:property [ sh:path ex:name ; sh:minCount 1 ; sh:datatype xsd:string ] ;
  sh:property [ sh:path ex:email ; sh:pattern "^[^@]+@[^@]+\\\\.[a-z]+$" ] .`,
    data: `@prefix ex: <http://example.org/> .

ex:Alice a ex:Person ; ex:name "Alice" ; ex:email "alice@example.org" .
ex:Bob   a ex:Person ; ex:email "not-an-email" .
ex:Carol a ex:Person ; ex:name 42 .`
  }
}

export const kgShapes = String.raw`@prefix sh:   <http://www.w3.org/ns/shacl#> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
@prefix ex:   <http://example.org/> .
@prefix xsd:  <http://www.w3.org/2001/XMLSchema#> .

ex:Employee rdfs:subClassOf ex:Person .

ex:EmployeeShape a sh:NodeShape ;
  sh:targetClass ex:Person, ex:Employee ;
  sh:property [
    sh:path ex:name ; sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:string ;
    sh:message "Every Person must have exactly one string name."
  ] ;
  sh:property [
    sh:path ex:role ; sh:minCount 1 ; sh:datatype xsd:string ;
    sh:message "Every Person must have a string role."
  ] ;
  sh:property [
    sh:path ex:email ; sh:minCount 1 ; sh:datatype xsd:string ;
    sh:pattern "^[^@]+@[^@]+\\.[a-z]+$" ;
    sh:message "Every Person must have a valid email address."
  ] ;
  sh:property [
    sh:path ex:age ; sh:minCount 1 ; sh:datatype xsd:integer ;
    sh:minInclusive 18 ; sh:maxInclusive 70 ;
    sh:message "Age must be an integer between 18 and 70."
  ] ;
  sh:property [
    sh:path ex:manages ; sh:class ex:Project ;
    sh:message "An employee can only manage a Project."
  ] .

ex:ProjectShape a sh:NodeShape ;
  sh:targetClass ex:Project ;
  sh:property [
    sh:path ex:title ; sh:minCount 1 ; sh:datatype xsd:string ;
    sh:message "Every Project must have a string title."
  ] .
`