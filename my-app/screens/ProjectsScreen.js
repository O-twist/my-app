
import React, { useEffect, useState, useContext } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { collection, onSnapshot, doc } from "firebase/firestore";
import { db } from "../firebase";
import { SelectedProjectContext } from "../context/SelectedProjectContext";

export default function ProjectsScreen({ navigation }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const { setSelectedProject } = useContext(SelectedProjectContext);

  useEffect(() => {
    const projectsCol = collection(db, "projects");
    const unsubProjects = onSnapshot(projectsCol, (snapshot) => {
      const projData = snapshot.docs.map(d => ({ id: d.id, ...d.data(), taskCount: 0 }));
      setProjects(projData);
      setLoading(false);
    }, (err) => {
      console.error("projects listener error", err);
      Alert.alert("Error", "Could not fetch projects.");
      setLoading(false);
    });

    return () => unsubProjects();
  }, []);

  useEffect(() => {
    const unsubscribes = projects.map((p) => {
      const tasksCol = collection(db, "projects", p.id, "tasks");
      return onSnapshot(tasksCol, (snap) => {
        setProjects(prev => prev.map(pr => pr.id === p.id ? { ...pr, taskCount: snap.size } : pr));
      }, (err) => console.error("tasks count listener error", err));
    });

    return () => unsubscribes.forEach(u => u && u());
  }, [projects.length]);

  const openTasks = (project) => {
    setSelectedProject(project);
    navigation.navigate("Tasks", { projectId: project.id });
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.row} onPress={() => openTasks(item)}>
      <Text style={styles.title}>{item.name || "Untitled Project"}</Text>
      <Text style={styles.count}>{item.taskCount ?? 0} tasks</Text>
    </TouchableOpacity>
  );

  if (loading) return (<View style={styles.center}><ActivityIndicator size="large" /></View>);

  return (
    <View style={styles.container}>
      {projects.length === 0 ? (
        <View style={styles.center}><Text>No projects yet.</Text></View>
      ) : (
        <FlatList
          data={projects}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          ItemSeparatorComponent={() => <View style={styles.sep} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  row: { padding: 12, backgroundColor: "#fff", borderRadius: 8, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: 16, fontWeight: "600" },
  count: { fontSize: 14, color: "#666" },
  sep: { height: 12 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" }
});
