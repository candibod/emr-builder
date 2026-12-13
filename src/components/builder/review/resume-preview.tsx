"use client";

import * as React from "react";

import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import SaveIcon from "@mui/icons-material/Save";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Unstable_Grid2";
import EditIcon from "@mui/icons-material/Edit";
import Typography from "@mui/material/Typography";
import CachedIcon from "@mui/icons-material/Cached";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";

import { move } from "@dnd-kit/helpers";
import { DragDropProvider } from "@dnd-kit/react";
import { useSortable } from "@dnd-kit/react/sortable";
import type { Resume } from "../../../lib/client";

interface SortableBullet {
  id: string;
  bullet: string;
}

interface ResumePreviewProps {
  resumeDetails: Resume | undefined;
  matchedSkills: string;
  bulletEditStatus: { state: string; bullet: string; id: string };
  handleClickCancel(action: string): any;
  handleEditAction(action: string, index: string, data?: any): any;
}

function SortableBulletRow({ item, index }: { item: SortableBullet; index: number }) {
  const { ref, handleRef, isDragging } = useSortable({ id: item.id, index });

  return (
    <div className="item" ref={ref} style={{ boxShadow: isDragging ? "0 4px 12px #0003" : undefined }}>
      <button
        type="button"
        className="dragHandle"
        ref={handleRef}
        aria-label={`Reorder bullet ${index + 1}`}
        style={{ touchAction: "none" }}
      >
        <DragIndicatorIcon />
      </button>
      <div>{item.bullet}</div>
    </div>
  );
}

export function ResumePreview({ resumeDetails, matchedSkills, bulletEditStatus, handleClickCancel, handleEditAction }: ResumePreviewProps): React.JSX.Element {
  const [updateLog, setUpdateLog] = React.useState<Record<string, string>>({});
  const [resume, setResume] = React.useState<Resume | undefined>(undefined);
  const [userAction, SetUserAction] = React.useState<{ state: string; bullet: string; id: string }>({ state: "", bullet: "", id: "" });
  const [sortableBullets, setSortableBullets] = React.useState<SortableBullet[][]>([]);

  React.useEffect(() => {
    setResume(resumeDetails);
    SetUserAction(bulletEditStatus);
  }, [resumeDetails, bulletEditStatus]);

  function get_split_element_in_string(element: string, index: number): string {
    return element.split(",")[index];
  }

  const matched_skills = matchedSkills.split(",");
  function highlight_text(point: string) {
    let updated_string = point;

    for (let i = 0; i < matched_skills.length; i++) {
      const index = updated_string.toLowerCase().indexOf(matched_skills[i].trim());
      const text = " <span class='skill-highlight'>";

      if (index !== -1) {
        const result = text.concat(updated_string.substring(index, index + matched_skills[i].trim().length), "</span>");
        updated_string = updated_string.substring(0, index) + result + updated_string.substring(index + matched_skills[i].trim().length);
      }
    }

    return updated_string;
  }

  function handleClickAction(action: string) {
    if (action === "reorder" && resume) {
      setSortableBullets(
        resume.experience.map(({ bullets }) =>
          bullets.map((bullet, index) => ({ id: String(index), bullet }))
        )
      );
    }

    if (action === "edit") setUpdateLog({});
    SetUserAction({ state: action, bullet: "", id: "" });
  }

  function handleSaveOrder() {
    const changes: Record<string, string> = {};
    sortableBullets.forEach((items, experienceIndex) => {
      items.forEach(({ bullet }, bulletIndex) => {
        if (bullet !== resume?.experience[experienceIndex].bullets[bulletIndex]) {
          changes[`exp_${experienceIndex}_${bulletIndex}`] = bullet;
        }
      });
    });

    if (Object.keys(changes).length === 0) {
      SetUserAction({ state: "", bullet: "", id: "" });
      handleClickCancel("");
      return;
    }

    handleEditAction("edit", "", changes);
  }

  function handleAddBullet(e: React.MouseEvent<HTMLDivElement>, index: string) {
    handleEditAction("add", index);
  }

  function handleReplaceBullet(e: React.MouseEvent<HTMLDivElement>, index: string) {
    handleEditAction("replace", index);
  }

  function handleDeleteBullet(e: React.MouseEvent<SVGSVGElement>, category: string, category_id: number, bullet_id: number) {
    if (category === "exp") {
      const updatedResume = structuredClone(resume);
      if (updatedResume) {
        updatedResume.experience[category_id].bullets.splice(bullet_id, 1);
        setResume(updatedResume);
      }
    }
    handleEditAction("delete", category + "_" + category_id + "_" + bullet_id);
  }

  function handleClickSave() {
    handleEditAction("edit", "", updateLog);
  }

  const handleEditInput = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>, index: string) => {
    const value = event.target.value;
    setUpdateLog((previous) => ({ ...previous, [index]: value }));
  };

  return resume ? (
    <Box sx={{ color: "#000", fontSize: "12px", height: "100%", width: "100%" }}>
      <Box sx={{ height: "38px" }}>
        <Typography gutterBottom align="center" variant="h5" component="div">
          Resume Preview
        </Typography>
        <Divider />
      </Box>
      <Box sx={{ height: "calc(100% - 100px)", overflowY: "scroll", margin: "5px 0", padding: "0 8px 0 8px" }}>
        <Box>
          <Box>
            <Typography align="center" variant="h6" component="div" sx={{ mt: 2, fontSize: "1.2rem" }}>
              <b>{resume.name}</b>
            </Typography>
            <Typography align="center" variant="body1" component="div" sx={{ fontSize: "0.8rem" }}>
              <span>Fairfax, VA | </span>
              <span>{resume.mobile_number} | </span>
              <a href="mailto:{resume.email}">{resume.email}</a>
              <span> | </span>
              <a target="_blank" href="{ resume.url }">
                {resume.url}
              </a>
            </Typography>
          </Box>
        </Box>
        <Box>
          <Box>
            <b>Education</b>
          </Box>
          {resume.education.map((education, index: number) => (
            <Box key={"education" + index}>
              <Grid container justifyContent="space-between" direction="row">
                <Box>
                  <span>{get_split_element_in_string(education.name, 0)}, </span>
                  <b>{get_split_element_in_string(education.name, 1)}, </b>
                  <b>{get_split_element_in_string(education.name, 2)}</b>
                </Box>
                <Box>{education.timeline}</Box>
              </Grid>
            </Box>
          ))}
        </Box>
        <hr></hr>

        <Box>
          <Box>
            <b>Skills</b>
          </Box>
          <ul>
            {resume.skills.map((skills, index: number) => (
              <li key={"skills" + index}>
                <b>{skills.category}</b>:&nbsp;<span dangerouslySetInnerHTML={{ __html: highlight_text(skills.skills.join(", ")) }}></span>
              </li>
            ))}
          </ul>
        </Box>
        <hr></hr>
        <Box>
          <Box>
            <Box sx={{ mb: 1, mt: 1 }}>
              <b>Experience</b>
            </Box>
            <Box>
              {resume.experience.map((experience, exp_index) => (
                <Box key={"exp_bullets" + exp_index}>
                  <Box>
                    <Grid container justifyContent="space-between" direction="row">
                      <Box>
                        <b>{get_split_element_in_string(experience.name, 0)}, </b>
                        <b>{get_split_element_in_string(experience.name, 1)},</b>
                        <span>{get_split_element_in_string(experience.name, 2)}</span>
                      </Box>
                      <Box>{experience.timeline}</Box>
                    </Grid>
                  </Box>
                  <Box className="resume-bullets" sx={{ textAlign: "justify" }}>
                    {userAction.state === "replace" && (
                      <>
                        {experience.bullets.map((bullet, index) => (
                          <Box key={index} sx={{ display: "flex", alignItems: "center", mb: 1, cursor: "pointer" }} onClick={(e) => handleReplaceBullet(e, "exp_" + exp_index + "_" + index)}>
                            <Box component="img" alt="Widgets" src="/assets/replace.png" sx={{ height: "100%", width: "100%", maxWidth: "20px", cursor: "pointer", marginRight: 2 }} />
                            <span dangerouslySetInnerHTML={{ __html: highlight_text(bullet) }} key={index}></span>
                          </Box>
                        ))}
                      </>
                    )}

                    {userAction.state === "delete" && (
                      <>
                        {experience.bullets.map((bullet, index) => (
                          <Box key={index} sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                            <DeleteOutlineIcon
                              color="error"
                              onClick={(e) => handleDeleteBullet(e, "exp", exp_index, index)}
                              sx={{ height: "100%", width: "100%", maxWidth: "20px", cursor: "pointer", marginRight: "10px" }}
                            />
                            <span dangerouslySetInnerHTML={{ __html: highlight_text(bullet) }} key={index}></span>
                          </Box>
                        ))}
                      </>
                    )}

                    {userAction.state === "edit" && (
                      <Box component="form" noValidate autoComplete="off">
                        {experience.bullets.map((bullet, index) => (
                          <TextField
                            hiddenLabel
                            fullWidth
                            size="small"
                            margin="dense"
                            variant="outlined"
                            key={index}
                            placeholder="Please enter a bullet point"
                            InputLabelProps={{ shrink: false }}
                            defaultValue={bullet}
                            onChange={(e) => handleEditInput(e, "exp_" + exp_index + "_" + index)}
                            inputProps={{ style: { fontSize: "13px" } }}
                          />
                        ))}
                      </Box>
                    )}

                    {userAction.state === "reorder" && (
                      <Box sx={{ mt: 1 }}>
                        <DragDropProvider
                          onDragEnd={(event) => {
                            setSortableBullets((lists) =>
                              lists.map((items, index) => index === exp_index ? move(items, event) : items)
                            );
                          }}
                        >
                          {sortableBullets[exp_index]?.map((item, index) => (
                            <SortableBulletRow key={item.id} item={item} index={index} />
                          ))}
                        </DragDropProvider>
                      </Box>
                    )}

                    {(userAction.state === "add" || userAction.state === "") && (
                      <>
                        {experience.bullets.map((bullet, index) => (
                          <p dangerouslySetInnerHTML={{ __html: highlight_text(bullet) }} key={index}></p>
                        ))}
                      </>
                    )}

                    {userAction.state === "add" && (
                      <Box sx={{ textAlign: "center", cursor: "pointer" }} onClick={(e) => handleAddBullet(e, "exp_" + exp_index)}>
                        <Box component="img" alt="Widgets" src="/assets/section-add.png" sx={{ height: "auto", width: "100%", maxWidth: "40px", mb: 2 }} />
                      </Box>
                    )}
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
          <hr></hr>
          <Box sx={{ mb: 1 }}>
            <Box sx={{ mb: 1, mt: 1 }}>
              <b>Projects</b>
            </Box>
            <Box>
              {resume.projects.map((project, proj_index) => (
                <Box key={project.name}>
                  <Box>
                    <Grid container justifyContent="space-between" direction="row">
                      <Box>
                        <b>{get_split_element_in_string(project.name, 0)}, </b>
                        <b>{get_split_element_in_string(project.name, 1)},</b>
                        <span>{get_split_element_in_string(project.name, 2)}</span>
                      </Box>
                    </Grid>
                  </Box>
                  <Box className="resume-bullets" sx={{ textAlign: "justify" }}>
                    {(userAction.state === "add" || userAction.state === "") && (
                      <>
                        {project.bullets.map((bullet) => (
                          <p dangerouslySetInnerHTML={{ __html: highlight_text(bullet) }} key={bullet}></p>
                        ))}
                      </>
                    )}

                    {userAction.state === "add" && (
                      <Box sx={{ textAlign: "center", cursor: "pointer" }} onClick={(e) => handleAddBullet(e, "proj_" + proj_index)}>
                        <Box component="img" alt="Widgets" src="/assets/section-add.png" sx={{ height: "auto", width: "100%", maxWidth: "40px", mb: 2 }} />
                      </Box>
                    )}
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>
      <Box component="div" sx={{ backgroundColor: "white", borderRadius: "30px" }}>
        <Divider />
        <Stack spacing={2} direction="row" sx={{ p: 1 }} justifyContent="center">
          {(userAction.state === "add" || userAction.state === "replace") && (
            <Button variant="contained" onClick={() => handleClickCancel("")} startIcon={<HighlightOffIcon />}>
              Cancel
            </Button>
          )}
          {userAction.state === "delete" && (
            <Button variant="contained" onClick={() => handleClickCancel("delete")} startIcon={<CheckCircleOutlineIcon />}>
              Save
            </Button>
          )}
          {userAction.state === "reorder" && (
            <Button variant="contained" onClick={handleSaveOrder} startIcon={<CheckCircleOutlineIcon />}>
              Save
            </Button>
          )}
          {userAction.state === "edit" && (
            <Button variant="contained" onClick={handleClickSave} startIcon={<SaveIcon />}>
              Save
            </Button>
          )}
          {userAction.state === "" && (
            <>
              <Button variant="contained" onClick={() => handleClickAction("edit")} startIcon={<EditIcon />}>
                Edit
              </Button>
              <Button variant="contained" onClick={() => handleClickAction("reorder")} startIcon={<CachedIcon />}>
                Re-Order
              </Button>
              <Button variant="contained" onClick={() => handleClickAction("delete")} startIcon={<DeleteOutlineIcon />}>
                Delete
              </Button>
            </>
          )}
        </Stack>
      </Box>
    </Box>
  ) : (
    <>Loading Resume....</>
  );
}
